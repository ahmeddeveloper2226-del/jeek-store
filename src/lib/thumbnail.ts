/**
 * Small copy of a product photo for the order document. Full photos are up to ~200 KB each, so a
 * cart with several items would exceed Firestore's 1 MB document limit and the order would fail.
 */
export function orderThumbnail(src: string): Promise<string> {
  if (!src.startsWith('data:')) return Promise.resolve(src);
  return new Promise((resolve) => {
    const img = new Image();
    img.onerror = () => resolve('');
    img.onload = () => {
      const scale = Math.min(1, 240 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve('');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.7));
    };
    img.src = src;
  });
}
