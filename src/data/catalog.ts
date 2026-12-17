import { Language, Order, Product, QuizAnswers } from '../types';

export const STORE_LOGO = '/assets/aistudio/jeek-store-logo.png';

export function formatCurrency(amount: number, language: Language): string {
  return language === 'ar'
    ? `${amount.toLocaleString()} ج.م`
    : `${amount.toLocaleString()} EGP`;
}

export interface QuizQuestion {
  id: keyof QuizAnswers;
  title: string;
  titleAr: string;
  subtitle: string;
  subtitleAr: string;
  options: {
    value: string;
    label: string;
    labelAr: string;
    hint: string;
    hintAr: string;
  }[];
}

export const PERFECT_BIKE_QUESTIONS: QuizQuestion[] = [
  {
    id: 'terrain',
    title: 'Where will you ride most days?',
    titleAr: 'أين ستقود دراجتك في أغلب الأيام؟',
    subtitle: 'Pick your primary surface and riding environment.',
    subtitleAr: 'اختر السطح والبيئة الأساسية لقيادتك.',
    options: [
      {
        value: 'city',
        label: 'City Streets & Commutes',
        labelAr: 'شوارع المدينة والتنقل اليومي',
        hint: 'Fast agility through traffic and urban alleys',
        hintAr: 'رشاقة عالية وسرعة وسط شوارع المدينة',
      },
      {
        value: 'tarmac',
        label: 'Open Road & Pure Speed',
        labelAr: 'الطرق السريعة والسرعة العالية',
        hint: 'Long-distance endurance and tarmac sprints',
        hintAr: 'مسافات طويلة وسرعة قصوى على الأسفلت',
      },
      {
        value: 'trail',
        label: 'Mountain Trails & Drops',
        labelAr: 'المسارات الجبلية والمنحدرات',
        hint: 'Rocks, dirt climbs, and suspension control',
        hintAr: 'طرق صخرية ووعرة تتطلب نظام تعليق قوي',
      },
      {
        value: 'park',
        label: 'Skateparks & Street Tricks',
        labelAr: 'الساحات وحركات الشوارع',
        hint: 'Jumps, grinds, manuals, and compact toughness',
        hintAr: 'قفزات وحركات استعراضية بهيكل صلب',
      },
      {
        value: 'mixed',
        label: 'Mixed Asphalt & Gravel',
        labelAr: 'مزيج بين الأسفلت والطرق الحصوية',
        hint: 'All-road freedom without limits',
        hintAr: 'حرية كاملة على جميع أنواع الطرق',
      },
    ],
  },
  {
    id: 'material',
    title: 'Which frame element matches your priority?',
    titleAr: 'ما خامة الهيكل المفضلة لديك؟',
    subtitle: 'Each element changes ride feel, weight, and durability.',
    subtitleAr: 'كل خامة تمنحك وزناً وإحساس قيادة مختلفاً.',
    options: [
      {
        value: 'carbon',
        label: 'T800 Carbon Fiber',
        labelAr: 'ألياف الكربون T800',
        hint: 'Ultra-lightweight and race-stiff acceleration',
        hintAr: 'أخف وزن وأقصى استجابة للسرعة',
      },
      {
        value: 'aluminum',
        label: 'Aerospace / 6061 Aluminum',
        labelAr: 'ألومنيوم 6061 / 7005',
        hint: 'Balanced strength, rust-proof, crisp handling',
        hintAr: 'توازن مثالي بين القوة والوزن الخفيف',
      },
      {
        value: 'chromoly',
        label: '4130 Chromoly Steel',
        labelAr: 'صلب كرومولي 4130',
        hint: 'Silky street vibration damping and timeless look',
        hintAr: 'يمتص اهتزازات الطريق بمظهر كلاسيكي حديث',
      },
      {
        value: 'iron',
        label: 'High-Tensile Iron Alloy',
        labelAr: 'سبيكة حديد عالية التحمل',
        hint: 'Bulletproof street toughness at sharp value',
        hintAr: 'صلابة قصوى للقفزات والاستخدام الشاق',
      },
    ],
  },
  {
    id: 'stance',
    title: 'What riding posture feels natural to you?',
    titleAr: 'ما وضعية القيادة الأكثر راحة لك؟',
    subtitle: 'Controls your handlebar reach and back angle.',
    subtitleAr: 'تحدد زاوية الجسم والانحناء أثناء القيادة.',
    options: [
      {
        value: 'aero',
        label: 'Aggressive Aero Tuck',
        labelAr: 'وضعية هجومية هوائية',
        hint: 'Low forward lean built for top speed',
        hintAr: 'انحناء أمامي لقص الهواء وتحقيق أقصى سرعة',
      },
      {
        value: 'balanced',
        label: 'Balanced Athletic Stance',
        labelAr: 'وضعية رياضية متوازنة',
        hint: 'Equal mix of power transfer and all-day comfort',
        hintAr: 'توازن بين الأداء الرياضي وراحة المسافات',
      },
      {
        value: 'upright',
        label: 'Upright & Playful',
        labelAr: 'وضعية مستقيمة وتحكم حر',
        hint: 'Tall bars, full visibility, agile control',
        hintAr: 'رؤية واضحة وتحكم مرن في المناورات',
      },
    ],
  },
  {
    id: 'height',
    title: 'What is your height bracket?',
    titleAr: 'ما هو طولك التقريبي؟',
    subtitle: 'We calibrate your recommended frame size automatically.',
    subtitleAr: 'نحدد مقاس الهيكل المثالي لك تلقائياً.',
    options: [
      {
        value: 'S',
        label: 'Under 168 cm (Frame S)',
        labelAr: 'أقل من ١٦٨ سم (مقاس S)',
        hint: 'Compact reach for nimble control',
        hintAr: 'أبعاد مدمجة للتحكم الدقيق',
      },
      {
        value: 'M',
        label: '168 – 179 cm (Frame M)',
        labelAr: '١٦٨ – ١٧٩ سم (مقاس M)',
        hint: 'Balanced mid-frame geometry',
        hintAr: 'توازن قياسي لمعظم الدراجين',
      },
      {
        value: 'L',
        label: '180 – 189 cm (Frame L)',
        labelAr: '١٨٠ – ١٨٩ سم (مقاس L)',
        hint: 'Extended cockpit for long leverage',
        hintAr: 'مساحة مريحة للقامات الطويلة',
      },
      {
        value: 'XL',
        label: '190 cm+ (Frame XL)',
        labelAr: '١٩٠ سم فأكثر (مقاس XL)',
        hint: 'Max wheelbase and tall stack height',
        hintAr: 'أكبر قاعدة عجلات لثبات كامل',
      },
    ],
  },
  {
    id: 'budget',
    title: 'Pick your target build tier',
    titleAr: 'اختر الفئة السعرية المناسبة',
    subtitle: 'Aligns drivetrain spec and wheelset level.',
    subtitleAr: 'تحدد مستوى العتاد والجنوط المناسبة لميزانيتك.',
    options: [
      {
        value: 'entry',
        label: 'Street Essential (450 – 750 EGP)',
        labelAr: 'فئة الشارع الأساسية (٤٥٠ – ٧٥٠ ج.م)',
        hint: 'Clean, tough, low-maintenance daily builds',
        hintAr: 'بساطة وقوة بتكلفة اقتصادية',
      },
      {
        value: 'mid',
        label: 'Performance Alloy (1,000 – 1,600 EGP)',
        labelAr: 'أداء الألومنيوم المتقدم (١٠٠٠ – ١٦٠٠ ج.م)',
        hint: 'Hydraulic brakes, air suspension or GRX shifting',
        hintAr: 'فرامل هيدروليك وناقل حركة احترافي',
      },
      {
        value: 'pro',
        label: 'Pro Flagship (1,800+ EGP)',
        labelAr: 'الفئة الاحترافية العليا (+١٨٠٠ ج.م)',
        hint: 'Carbon aero frames, Di2 electronic & full enduro rigs',
        hintAr: 'أعلى المواصفات من الكربون والتعليق الكامل',
      },
    ],
  },
];

export interface ScoredBikeMatch {
  bike: Product;
  score: number;
  reasons: string[];
  reasonsAr: string[];
}

export function scorePerfectBikes(
  answers: QuizAnswers,
  catalogProducts: Product[],
): ScoredBikeMatch[] {
  const bikes = catalogProducts.filter((p) => p.category === 'bikes');
  const results: ScoredBikeMatch[] = bikes.map((bike) => {
    const knownFrame = bike.element !== 'N/A';
    let points = 55;
    const reasons: string[] = [];
    const reasonsAr: string[] = [];

    if (bike.fitProfile?.terrains.includes(answers.terrain)) {
      points += 20;
      reasons.push(`Engineered specifically for ${answers.terrain} riding`);
      reasonsAr.push('مصممة خصيصاً لنوع المسار الذي اخترته');
    }

    if (knownFrame && bike.elementKey === answers.material) {
      points += 14;
      reasons.push(`Matches your preferred ${bike.element} frame`);
      reasonsAr.push(`تأتي بخامة ${bike.elementAr} التي فضلتها`);
    }

    if (bike.fitProfile?.stance === answers.stance) {
      points += 8;
      reasons.push('Geometry aligns directly with your preferred riding posture');
      reasonsAr.push('هندسة الهيكل تطابق وضعية القيادة المفضلة لديك');
    }

    if (bike.fitProfile?.budgetTier === answers.budget) {
      points += 7;
      reasons.push('Hits your target build tier and component level');
      reasonsAr.push('تناسب الفئة السعرية ومستوى المواصفات المطلوب');
    }

    const sizeMatched =
      bike.sizes.some((s) => s.startsWith(answers.height)) || bike.sizes.length === 1;
    if (sizeMatched) {
      points += 3;
    }

    if (reasons.length === 0) {
      reasons.push('Versatile build adaptable to daily street riding');
      reasonsAr.push('تصميم عملي قابل للتكيف مع القيادة اليومية');
    }

    return {
      bike,
      score: Math.min(99, points),
      reasons,
      reasonsAr,
    };
  });

  return results.sort((a, b) => b.score - a.score);
}