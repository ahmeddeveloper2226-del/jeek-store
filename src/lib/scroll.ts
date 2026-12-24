/** Moves the page at once, without the smooth animation. Works on old phones, which ignore `behavior`. */
export function jumpTo(y: number) {
  const root = document.documentElement;
  root.style.scrollBehavior = 'auto';
  window.scrollTo(0, y);
  root.style.scrollBehavior = '';
}
