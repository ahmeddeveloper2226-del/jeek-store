import { PageRoute } from '../types';

/** Every page has its own address (#/products, #/product/<id>) so back, forward and refresh work. */
const PAGES: PageRoute[] = [
  'products', 'categories', 'maintenance', 'orders', 'compare', 'profile',
  'perfect-bike-quiz', 'perfect-bike-result',
];

export interface PageLocation {
  route: PageRoute;
  productId: string;
}

export function readLocation(): PageLocation {
  const [page, id] = window.location.hash.replace(/^#\/?/, '').split('/');
  if (page === 'product' && id) {
    try {
      return { route: 'product-detail', productId: decodeURIComponent(id) };
    } catch {
      return { route: 'home', productId: '' };
    }
  }
  const route = PAGES.find((p) => p === page);
  return { route: route || 'home', productId: '' };
}

/** Adds a history entry for the page, remembering how far down the current one was scrolled. */
export function pushLocation({ route, productId }: PageLocation) {
  const current = readLocation();
  if (current.route === route && current.productId === productId) return;
  const hash =
    route === 'home' ? '' : route === 'product-detail' ? `#/product/${encodeURIComponent(productId)}` : `#/${route}`;
  window.history.replaceState({ scrollY: window.scrollY }, '');
  window.history.pushState({ scrollY: 0 }, '', window.location.pathname + window.location.search + hash);
}

/** Runs when the customer presses the browser's back or forward button. */
export function onBackForward(show: (location: PageLocation) => void) {
  window.history.scrollRestoration = 'manual';
  const handle = (e: PopStateEvent) => {
    show(readLocation());
    const scrollY = (e.state as { scrollY?: number } | null)?.scrollY;
    // Wait for the page to be drawn. No saved position = an in-page link, which scrolls by itself.
    if (scrollY !== undefined) {
      window.setTimeout(() => window.scrollTo({ top: scrollY, behavior: 'instant' }), 0);
    }
  };
  window.addEventListener('popstate', handle);
  return () => window.removeEventListener('popstate', handle);
}
