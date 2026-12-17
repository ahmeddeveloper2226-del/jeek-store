import { useEffect, useState } from 'react';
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

interface EntryState {
  scrollY?: number;
  page?: Record<string, unknown>;
}

// Search text and filters of the page on screen, kept in its history entry.
let pageState = (window.history.state as EntryState | null)?.page ?? {};
let saveTimer = 0;

function savePageState(extra: EntryState = {}) {
  window.clearTimeout(saveTimer);
  window.history.replaceState({ ...window.history.state, ...extra, page: pageState }, '');
}

/** useState that is restored when the customer comes back to the page or refreshes it. */
export function usePageState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => (key in pageState ? (pageState[key] as T) : initial));
  useEffect(() => {
    pageState = { ...pageState, [key]: value };
    // Delayed because browsers limit how often history may be written (typing, dragging a slider).
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(savePageState, 300);
  }, [key, value]);
  return [value, setValue] as const;
}

/** Adds a history entry for the page, remembering how far down the current one was scrolled. */
export function pushLocation({ route, productId }: PageLocation) {
  const current = readLocation();
  if (current.route === route && current.productId === productId) return;
  const hash =
    route === 'home' ? '' : route === 'product-detail' ? `#/product/${encodeURIComponent(productId)}` : `#/${route}`;
  savePageState({ scrollY: window.scrollY });
  pageState = {};
  window.history.pushState({ scrollY: 0 }, '', window.location.pathname + window.location.search + hash);
}

/** Runs when the customer presses the browser's back or forward button. */
export function onBackForward(show: (location: PageLocation) => void) {
  window.history.scrollRestoration = 'manual';
  const handle = (e: PopStateEvent) => {
    window.clearTimeout(saveTimer);
    const state = e.state as EntryState | null;
    pageState = state?.page ?? {};
    show(readLocation());
    const scrollY = state?.scrollY;
    // Wait for the page to be drawn. No saved position = an in-page link, which scrolls by itself.
    if (scrollY !== undefined) {
      window.setTimeout(() => window.scrollTo({ top: scrollY, behavior: 'instant' }), 0);
    }
  };
  const handleLeave = () => savePageState();
  window.addEventListener('popstate', handle);
  window.addEventListener('pagehide', handleLeave);
  return () => {
    window.removeEventListener('popstate', handle);
    window.removeEventListener('pagehide', handleLeave);
  };
}
