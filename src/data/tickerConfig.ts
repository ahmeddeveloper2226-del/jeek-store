import { TickerConfig } from '../types';

// Text of the moving tape under the home hero. The admin panel can override it
// (stored in Firestore: config/ticker); this is what shows until then.
export const DEFAULT_TICKER_CONFIG: TickerConfig = {
  textEn: 'JEEK STORE · STREET VELOCITY · T800 CARBON · 6061 ALUMINUM · 4130 CHROMOLY · 95% PRE-BUILT DELIVERY',
  textAr: 'جيك ستور · سرعة الشارع · ألياف كربون T800 · ألومنيوم 6061 · كرومولي 4130 · شحن وتجميع مجاني',
};
