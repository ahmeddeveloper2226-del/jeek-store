import { Product } from '../types';

type FireValue = {
  mapValue?: { fields?: Record<string, FireValue> };
  arrayValue?: { values?: FireValue[] };
  integerValue?: string;
  nullValue?: null;
  [kind: string]: unknown;
};

function decode(v: FireValue): unknown {
  if (v.mapValue) return decodeFields(v.mapValue.fields);
  if (v.arrayValue) return (v.arrayValue.values || []).map(decode);
  if (v.integerValue !== undefined) return Number(v.integerValue);
  if ('nullValue' in v) return null;
  return Object.values(v)[0];
}

function decodeFields(fields: Record<string, FireValue> = {}): Record<string, unknown> {
  return Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, decode(v)]));
}

/** Everything except `image`: cover photos are ~99% of the catalog's size. */
const PREVIEW_FIELDS = [
  'id', 'sortIndex', 'name', 'nameAr', 'category', 'subCategory', 'subCategoryAr', 'bikeType',
  'details', 'price', 'element', 'elementAr', 'elementKey', 'sizes', 'wheelSize', 'weightKg',
  'drivetrain', 'drivetrainAr', 'brakes', 'brakesAr', 'fork', 'forkAr', 'colors', 'galleryCount',
  'isTopSale', 'rating', 'description', 'descriptionAr', 'highlights', 'highlightsAr', 'geometry',
  'reviews', 'fitProfile',
];

/**
 * The live catalog without photos, so a first-time visitor sees the real products at once while
 * the full catalog is still downloading. The Firestore SDK cannot skip fields; its REST API can.
 */
export async function fetchCatalogPreview(signal: AbortSignal): Promise<Product[]> {
  const base =
    `https://firestore.googleapis.com/v1/projects/${import.meta.env.VITE_FIREBASE_PROJECT_ID}` +
    '/databases/(default)/documents/products';
  const params = new URLSearchParams({
    key: import.meta.env.VITE_FIREBASE_API_KEY as string,
    pageSize: '300',
  });
  PREVIEW_FIELDS.forEach((f) => params.append('mask.fieldPaths', f));

  const products: Product[] = [];
  let pageToken = '';
  do {
    if (pageToken) params.set('pageToken', pageToken);
    const res = await fetch(`${base}?${params}`, { signal });
    if (!res.ok) throw new Error(`Catalog preview failed (${res.status})`);
    const page = (await res.json()) as {
      documents?: { fields?: Record<string, FireValue> }[];
      nextPageToken?: string;
    };
    for (const d of page.documents || []) {
      products.push({ ...(decodeFields(d.fields) as unknown as Product), image: '' });
    }
    pageToken = page.nextPageToken || '';
  } while (pageToken);
  return products;
}
