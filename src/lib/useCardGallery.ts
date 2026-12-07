import { useEffect, useRef, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from './firebase';
import { Product } from '../types';

/**
 * Photos a product card can flip through: the cover plus the gallery.
 * Gallery photos are downloaded only on the first flip. Products without a saved
 * galleryCount are checked once their card scrolls into view.
 */
export function useCardGallery(product: Product) {
  const ref = useRef<HTMLDivElement>(null);
  const [wanted, setWanted] = useState(false);
  const [extra, setExtra] = useState<string[] | null>(null);
  const [index, setIndex] = useState(0);
  const { id, galleryCount } = product;

  useEffect(() => {
    setWanted(false);
    setExtra(null);
    setIndex(0);
  }, [id, galleryCount]);

  useEffect(() => {
    const el = ref.current;
    if (galleryCount !== undefined || !el) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setWanted(true);
        observer.disconnect();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [id, galleryCount]);

  useEffect(() => {
    if (!wanted || !db || galleryCount === 0) return;
    let cancelled = false;
    getDocs(collection(db, 'products', id, 'gallery'))
      .then((snap) => {
        if (cancelled) return;
        setExtra(
          [...snap.docs]
            .sort((a, b) => Number(a.id) - Number(b.id))
            .map((d) => d.data().image as string),
        );
      })
      .catch(() => {
        if (!cancelled) setWanted(false); // the next flip tries again
      });
    return () => {
      cancelled = true;
    };
  }, [wanted, id, galleryCount]);

  const total = 1 + (extra ? extra.length : (galleryCount ?? 0));
  const current = index < total ? index : 0;

  const step = (delta: number) => {
    setWanted(true);
    setIndex((current + delta + total) % total);
  };

  return {
    ref,
    total,
    index: current,
    src: (current > 0 && extra?.[current - 1]) || product.image,
    step,
  };
}
