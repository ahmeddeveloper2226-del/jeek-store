/**
 * Styles for old browsers.
 *
 * Tailwind 4 writes CSS for Chrome 111+ / iOS 16.4+. After the build this plugin makes a second
 * stylesheet for older ones (Windows 7/8, old Android phones and iPhones) and index.html loads the
 * one that fits. New browsers keep the original file unchanged.
 */
import fs from 'fs';
import path from 'path';
import { transform } from 'lightningcss';
import postcss from 'postcss';
import parser from 'postcss-selector-parser';

const v = (major, minor = 0) => (major << 16) | (minor << 8);
const TARGETS = { chrome: v(49), safari: v(10), ios_saf: v(10), firefox: v(52), edge: v(15), samsung: v(5) };
const LAYERS = ['properties', 'theme', 'base', 'components', 'utilities'];
const SIDES = { start: ['left', 'right'], end: ['right', 'left'] };
const clean = (s) => s.trim().replace(/\s+/g, ' ');

/** [ids, classes, elements] of a selector, with :where() = 0 and :is()/:not() = their strongest part. */
function specificity(node) {
  const sum = [0, 0, 0];
  const add = (x) => x.forEach((n, i) => (sum[i] += n));
  const strongest = (list) => list.map(specificity).sort((a, b) => b[0] - a[0] || b[1] - a[1] || b[2] - a[2])[0];
  node.nodes.forEach((n) => {
    if (n.type === 'id') add([1, 0, 0]);
    else if (n.type === 'class' || n.type === 'attribute') add([0, 1, 0]);
    else if (n.type === 'tag') add([0, 0, 1]);
    else if (n.type === 'pseudo') {
      if (n.value === ':where') return;
      if ((n.value === ':is' || n.value === ':not') && n.nodes.length) add(strongest(n.nodes));
      else add(parser.isPseudoElement(n) ? [0, 0, 1] : [0, 1, 0]);
    }
  });
  return sum;
}

const parse = (text) => parser().astSync(text).nodes[0];

/** Rewrites one selector without :is() / :where(). Returns every plain selector it stands for. */
function expand(text) {
  const sel = parse(text);
  let target;
  sel.walkPseudos((n) => {
    if (!target && (n.value === ':where' || n.value === ':is') && n.nodes.length) target = n;
  });
  if (!target) return [clean(text)];
  const results = [];
  const index = [];
  target.nodes.forEach((option) => {
    const arg = clean(option.toString());
    // Right-to-left variant: the page direction is always set on <html>.
    if (/:lang\(|:dir\(/.test(arg)) {
      if (!index.includes('rtl')) {
        index.push('rtl');
        const copy = replaceTarget(text, '');
        results.push(`html[dir=rtl] ${copy}`);
      }
      return;
    }
    if (/ \*$/.test(arg) && !/^[>+~]/.test(arg)) results.push(`${arg.slice(0, -2)} ${replaceTarget(text, '') || '*'}`);
    else results.push(replaceTarget(text, arg));
  });
  return results.flatMap(expand);
}

function replaceTarget(text, arg) {
  const sel = parse(text);
  let done = false;
  sel.walkPseudos((n) => {
    if (done || !((n.value === ':where' || n.value === ':is') && n.nodes.length)) return;
    done = true;
    // "button:where(x)" and "x" alone are both simply glued together; a tag name must come first.
    n.replaceWith(parser.string({ value: arg }));
  });
  return clean(sel.toString());
}

/** Adds weight before any pseudo-element so the original winner of every conflict still wins. */
function weigh(text, ids, classes) {
  if (ids <= 0 && classes <= 0) return text;
  const pad = ':not(#_)'.repeat(Math.max(0, ids)) + ':not(._)'.repeat(Math.max(0, classes));
  const sel = parse(text);
  const at = sel.nodes.findIndex((n) => n.type === 'pseudo' && parser.isPseudoElement(n));
  if (at < 0) return clean(text) + pad;
  const parts = sel.nodes.map(String);
  return clean(parts.slice(0, at).join('')) + pad + parts.slice(at).join('');
}

const TRANSFORM =
  'translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-turn)) scale(var(--tw-scale-x),var(--tw-scale-y))';

function plainDeclarations(rule) {
  const directional = { left: [], right: [] }; // declarations for left-to-right / right-to-left pages
  const both = (d, props) => {
    props.forEach((prop) => d.cloneBefore({ prop }));
    d.remove();
  };
  rule.each((d) => {
    if (d.type !== 'decl') return;
    let m;
    if (d.prop === 'inset' && !/ /.test(d.value)) both(d, ['top', 'right', 'bottom', 'left']);
    else if (d.prop === 'inset-inline') both(d, ['left', 'right']);
    else if ((m = d.prop.match(/^(margin|padding)-inline$/))) both(d, [`${m[1]}-left`, `${m[1]}-right`]);
    else if ((m = d.prop.match(/^(margin|padding)-block$/))) both(d, [`${m[1]}-top`, `${m[1]}-bottom`]);
    else if ((m = d.prop.match(/^(margin|padding)-block-(start|end)$/)))
      both(d, [`${m[1]}-${m[2] === 'start' ? 'top' : 'bottom'}`]);
    else if ((m = d.prop.match(/^(margin|padding|inset|border)-inline-(start|end)(-\w+)?$/))) {
      const name = (side) => (m[1] === 'inset' ? side : `${m[1]}-${side}${m[3] || ''}`);
      const [ltr, rtl] = SIDES[m[2]];
      directional.left.push(d.clone({ prop: name(ltr) }));
      directional.right.push(d.clone({ prop: name(rtl) }));
      d.remove();
    } else if (d.prop === 'translate') {
      const own = d.value.includes('var(') ? TRANSFORM : `translate(${d.value.trim().split(/\s+/).join(',')})`;
      d.replaceWith(d.clone({ prop: 'transform', value: own }));
    } else if (d.prop === 'scale') {
      if (!d.value.includes('var(')) {
        d.cloneBefore({ prop: '--tw-scale-x' });
        d.cloneBefore({ prop: '--tw-scale-y' });
      }
      d.replaceWith(d.clone({ prop: 'transform', value: TRANSFORM }));
    } else if (d.prop === 'rotate') {
      d.cloneBefore({ prop: '--tw-turn' });
      d.replaceWith(d.clone({ prop: 'transform', value: TRANSFORM }));
    } else if (d.prop === 'gap') d.cloneBefore({ prop: 'grid-gap' });
    else if (d.prop === 'row-gap') d.cloneBefore({ prop: 'grid-row-gap' });
    else if (d.prop === 'column-gap') d.cloneBefore({ prop: 'grid-column-gap' });
    else if (/^overflow(-x|-y)?$/.test(d.prop) && d.value === 'clip') d.value = 'hidden';
  });
  rule.walkDecls(/^--tw-scale/, (d) => {
    d.value = d.value.replace(/^([\d.]+)%$/, (_, n) => String(Number(n) / 100));
  });
  return directional;
}

export function toLegacyCss(source) {
  const root = postcss.parse(source);
  const initial = {};
  root.walkAtRules('property', (a) => {
    a.walkDecls('initial-value', (d) => (initial[a.params.trim()] = d.value));
    a.remove();
  });
  root.walkAtRules('supports', (a) => {
    if (/color-mix|rgb\(from/.test(a.params) && !/hyphens/.test(a.params)) a.remove(); // a plain colour precedes it
    else if (/hyphens/.test(a.params)) a.replaceWith(a.nodes); // Tailwind's own defaults for browsers without @property
  });

  // Tailwind's half-transparent hint text needs color-mix(); half opacity looks the same.
  root.walkRules(/::placeholder$/, (rule) => {
    rule.walkDecls('color', (d) => {
      if (/currentcolor/i.test(d.value)) d.replaceWith({ prop: 'opacity', value: '.5' });
    });
  });

  const jobs = [];
  root.walkRules((rule) => {
    if (rule.parent.type === 'atrule' && /keyframes/.test(rule.parent.name)) return;
    let layer = LAYERS.length;
    for (let p = rule.parent; p; p = p.parent)
      if (p.type === 'atrule' && p.name === 'layer') layer = LAYERS.indexOf(p.params);
    jobs.push({ rule, level: Math.max(0, layer - 1) });
  });

  const gaps = [];
  jobs.forEach(({ rule, level }) => {
    // `gap` needs its own fallback for flexbox
    const single = rule.selectors.length === 1 && rule.selector.match(/^\.((?:\\.|[\w-])+)$/);
    if (single) {
      rule.walkDecls(/^(gap|row-gap|column-gap)$/, (d) => {
        const media = rule.parent.type === 'atrule' && rule.parent.name === 'media' ? rule.parent.params : '';
        gaps.push({ media, name: single[1], prop: d.prop, value: d.value });
      });
    }

    const { left, right } = plainDeclarations(rule);
    const variants = [];
    if (rule.nodes.length) variants.push([rule.nodes.map((n) => n.clone()), '']);
    if (left.length) variants.push([left, 'html[dir=ltr] ']);
    if (right.length) variants.push([right, 'html[dir=rtl] ']);

    const output = [];
    variants.forEach(([nodes, prefix]) => {
      rule.selectors.forEach((original) => {
        const [ids, classes] = specificity(parse(original));
        expand(original).forEach((plain) => {
          const full = prefix + plain;
          const now = specificity(parse(full));
          const important = nodes.every((n) => n.important);
          const text = weigh(full, important ? 0 : level + ids - now[0], classes + 4 - now[1]);
          output.push(postcss.rule({ selector: text, nodes: nodes.map((n) => n.clone()) }));
        });
      });
    });
    rule.replaceWith(output);
  });
  root.walkAtRules('layer', (a) => (a.nodes ? a.replaceWith(a.nodes) : a.remove()));

  const defaults = {
    // Tailwind only declares the ones a site uses, but TRANSFORM needs all of them.
    '--tw-translate-x': '0', '--tw-translate-y': '0', '--tw-scale-x': '1', '--tw-scale-y': '1', '--tw-turn': '0deg',
    ...initial,
  };
  const start = Object.entries(defaults).map(([k, val]) => `${k}:${val}`).join(';');
  root.prepend(postcss.parse(`*{${start}}*::before{${start}}*::after{${start}}`));

  root.append(postcss.parse(flexGapCss(gaps) + aspectCss(source)));

  let css = root.toString().replace(/calc\(infinity ?\* ?1px\)/g, '9999px');
  css = transform({ filename: 'legacy.css', code: Buffer.from(css), minify: true, targets: TARGETS, errorRecovery: true }).code.toString();
  // #rrggbbaa is unknown to browsers from before 2017
  return css
    .replace(/3\.40282e38px/g, '9999px')
    .replace(/#([\da-f]{8}|[\da-f]{4})\b(?![\w-])/gi, (_, hex) => {
      const full = hex.length === 4 ? [...hex].map((c) => c + c).join('') : hex;
      const n = [0, 2, 4, 6].map((i) => parseInt(full.slice(i, i + 2), 16));
      return `rgba(${n[0]},${n[1]},${n[2]},${Math.round((n[3] / 255) * 1000) / 1000})`;
    });
}

/** Margins that imitate `gap` in flexbox rows and columns. Weak, so an item's own margin still wins. */
function flexGapCss(gaps) {
  const out = [];
  const put = (medias, text) => out.push(medias.filter(Boolean).reduceRight((t, m) => `@media ${m}{${t}}`, text));
  // `strength` settles which direction wins when a box changes direction on wider screens.
  const rule = (page, box, items, strength, css) =>
    ['.flex', '.inline-flex']
      .map((f) => `html.no-flex-gap${page} ${f}${box}>${items}${':not(#_)'.repeat(2)}${':not(._)'.repeat(strength)}{${css}}`)
      .join('');
  const row = (box, value, strength) =>
    rule('[dir=ltr]', box, '*+*', strength, `margin-top:0;margin-right:0;margin-left:${value}`) +
    rule('[dir=rtl]', box, '*+*', strength, `margin-top:0;margin-left:0;margin-right:${value}`);
  const column = (box, value, strength) =>
    rule('[dir]', box, '*+*', strength, `margin-top:${value};margin-left:0;margin-right:0`);

  gaps.forEach(({ media, name, prop, value }) => {
    const half = `calc(${value} / 2)`;
    // Wrapping rows: half the gap around every item.
    const around = { gap: `margin:${half}`, 'row-gap': `margin-top:${half};margin-bottom:${half}`, 'column-gap': `margin-left:${half};margin-right:${half}` };
    put([media], rule('[dir]', `.flex-wrap.${name}`, '*', 0, around[prop]));
    // The row itself grows by the same amount, so nothing moves inwards or wraps too early.
    const pull = around[prop].replace(/ \/ 2\)/g, ' / -2)');
    put([media], ['.flex', '.inline-flex'].map((f) => `html.no-flex-gap ${f}.flex-wrap.${name}:not([class*=border])${':not(#_)'.repeat(2)}{${pull}}`).join(''));
    if (prop !== 'gap') return;
    put([media], row(`.${name}:not(.flex-wrap)`, value, 0));
    put([media], column(`.flex-col.${name}`, value, 2));
    Object.entries({ sm: '40rem', md: '48rem', lg: '64rem' }).forEach(([size, width]) =>
      put([`(min-width:${width})`, media], row(`.${size}\\:flex-row.${name}`, value, 4)),
    );
  });
  return out.join('');
}

/** Boxes with a fixed shape (photos) for browsers without `aspect-ratio`. */
function aspectCss(source) {
  const out = [];
  postcss.parse(source).walkDecls('aspect-ratio', (d) => {
    const m = d.value.match(/^([\d.]+) ?\/ ?([\d.]+)$/);
    const sel = d.parent.selector;
    const W = ':not(#_)'.repeat(4);
    if (d.value === 'auto' && /aspect-auto/.test(sel) && d.parent.parent.name === 'media')
      out.push(`@media ${d.parent.parent.params}{${sel}${W}:not(._)::before{display:none}}`);
    if (!m || !/^\.aspect/.test(sel)) return;
    out.push(
      `${sel}${W}{position:relative}` +
        `${sel}${W}::before{content:"";display:block;width:0;padding-top:${(Number(m[2]) / Number(m[1])) * 100}%}` +
        `${sel}>img${W}{position:absolute;top:0;left:0;width:100%;height:100%}` +
        `${sel}>.h-full${W}{position:absolute;top:0;left:0;right:0;bottom:0}`,
    );
  });
  return `@supports not (aspect-ratio:1/1){${out.join('')}}`;
}

/**
 * Runs before anything is drawn: picks the stylesheet and notes missing flexbox gaps.
 * ":nth-child(1 of a)" arrived in Chrome 111, so it rules out 109 (Windows 7/8) and its unfinished colours.
 */
const loader = (modern, legacy) =>
  `<script>(function(){var c=window.CSS&&CSS.supports,ok=c&&CSS.supports('color','color-mix(in oklab, red, blue)')&&CSS.supports('translate','1px')&&CSS.supports('selector(:nth-child(1 of a))');` +
  `document.write('<link rel="stylesheet" href="'+(ok?'${modern}':'${legacy}')+'">');` +
  `if(ok)return;var h=document.documentElement,d=document.createElement('div'),i=document.createElement('div');` +
  `d.style.cssText='display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden';` +
  `d.appendChild(i);d.appendChild(i.cloneNode());h.appendChild(d);if(d.scrollHeight!==1)h.className+=' no-flex-gap';h.removeChild(d)})()</script>`;

export default function legacyCss() {
  let dist = 'dist';
  return {
    name: 'legacy-css',
    apply: 'build',
    config(config) {
      // plugin-legacy rewrites the CSS for old browsers its own way, which breaks left/right positions.
      // Keep Tailwind's CSS as it is; toLegacyCss() makes the version for old browsers.
      config.build.cssTarget = ['chrome111', 'edge111', 'firefox114', 'safari16.4'];
    },
    configResolved(config) {
      dist = path.resolve(config.root, config.build.outDir);
    },
    closeBundle(error) {
      if (error) return;
      const file = path.join(dist, 'index.html');
      const html = fs.readFileSync(file, 'utf8');
      const link = html.match(/<link rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/);
      if (!link) throw new Error('legacy-css: stylesheet not found in index.html');
      const modern = link[1];
      const legacy = modern.replace(/\.css$/, '-legacy.css');
      const css = toLegacyCss(fs.readFileSync(path.join(dist, modern), 'utf8'));
      fs.writeFileSync(path.join(dist, legacy), css);
      fs.writeFileSync(file, html.replace(link[0], () => loader(modern, legacy)));
    },
  };
}
