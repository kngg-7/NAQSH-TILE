import { Language } from './i18n.ts';

export interface SanctuaryRelicDef {
  id: string;
  requiredClears: number;
  rewardGems: number;
  nameByLang: Record<Language, string>;
  noteByLang: Record<Language, string>;
  accent: string;
  glyph: 'basin' | 'arch' | 'fountain' | 'dome' | 'lantern' | 'pavilion';
}

export const SANCTUARY_RELICS: SanctuaryRelicDef[] = [
  {
    id: 'relic_jade_basin',
    requiredClears: 3,
    rewardGems: 15,
    accent: '#4DD09F',
    glyph: 'basin',
    nameByLang: {
      en: 'Jade Courtyard Basin',
      ar: 'حوض الفناء اليشمي',
      tr: 'Yeşim Avlu Havuzu',
      de: 'Jadehalle-Becken',
      ku: 'حەوزی حەوشەی یەشمی',
    },
    noteByLang: {
      en: 'Clear 3 stages to polish the entrance basin.',
      ar: 'أكمل 3 مراحل لصقل حوض المدخل.',
      tr: 'Giriş havuzunu parlatmak için 3 bölüm tamamla.',
      de: 'Schließe 3 Level ab, um das Becken zu polieren.',
      ku: '3 قۆناغ تەواو بکە بۆ جوانکردنی حەوزی دەروازە.',
    },
  },
  {
    id: 'relic_gilded_arch',
    requiredClears: 8,
    rewardGems: 20,
    accent: '#F5C451',
    glyph: 'arch',
    nameByLang: {
      en: 'Gilded Marble Arch',
      ar: 'قوس المرمر المذهّب',
      tr: 'Yaldızlı Mermer Kemer',
      de: 'Vergoldeter Marmorbogen',
      ku: 'کەوانەی مەرمەڕی زێڕین',
    },
    noteByLang: {
      en: 'Clear 8 stages to gild the sanctuary arch.',
      ar: 'أكمل 8 مراحل لتذهيب قوس الرواق.',
      tr: 'Kemeri yaldızlamak için 8 bölüm tamamla.',
      de: 'Schließe 8 Level ab, um den Bogen zu vergolden.',
      ku: '8 قۆناغ تەواو بکە بۆ زێڕینکردنی کەوانەکە.',
    },
  },
  {
    id: 'relic_lotus_fountain',
    requiredClears: 15,
    rewardGems: 30,
    accent: '#63D2FF',
    glyph: 'fountain',
    nameByLang: {
      en: 'Lotus Water Fountain',
      ar: 'نافورة اللوتس الرخامية',
      tr: 'Nilüfer Mermer Çeşmesi',
      de: 'Lotus-Marmorbrunnen',
      ku: 'کانیی لۆتۆسی مەرمەڕین',
    },
    noteByLang: {
      en: 'Clear 15 stages to awaken the courtyard stream.',
      ar: 'أكمل 15 مرحلة لإحياء نافورة الفناء.',
      tr: 'Çeşmeyi canlandırmak için 15 bölüm tamamla.',
      de: 'Schließe 15 Level ab, um den Brunnen zu erwecken.',
      ku: '15 قۆناغ تەواو بکە بۆ کارپێکردنی کانییەکە.',
    },
  },
  {
    id: 'relic_star_dome',
    requiredClears: 25,
    rewardGems: 45,
    accent: '#F7D774',
    glyph: 'dome',
    nameByLang: {
      en: 'Eight-Point Star Dome',
      ar: 'قبة النجمة الثمانية',
      tr: 'Sekiz Köşeli Kubbe',
      de: 'Achtstern-Kuppel',
      ku: 'گومەزی ئەستێرەی هەشتگۆشە',
    },
    noteByLang: {
      en: 'Clear 25 stages to inlaid the star cupola.',
      ar: 'أكمل 25 مرحلة لترصيع قبة النجمة بالذهب.',
      tr: 'Kubbenin yıldızlarını işlemek için 25 bölüm tamamla.',
      de: 'Schließe 25 Level ab, um die Kuppel zu vollenden.',
      ku: '25 قۆناغ تەواو بکە بۆ ڕازاندنەوەی گومەزەکە.',
    },
  },
  {
    id: 'relic_lantern_hall',
    requiredClears: 40,
    rewardGems: 60,
    accent: '#34D399',
    glyph: 'lantern',
    nameByLang: {
      en: 'Emerald Lantern Hall',
      ar: 'رواق الفوانيس الزمردية',
      tr: 'Zümrüt Fener Salonu',
      de: 'Smaragd-Laternenhalle',
      ku: 'هۆڵی فانۆسی زومرودی',
    },
    noteByLang: {
      en: 'Clear 40 stages to illuminate the colonnade.',
      ar: 'أكمل 40 مرحلة لإنارة رواق الفوانيس.',
      tr: 'Revakları aydınlatmak için 40 bölüm tamamla.',
      de: 'Schließe 40 Level ab, um die Halle zu erleuchten.',
      ku: '40 قۆناغ تەواو بکە بۆ ڕووناککردنەوەی هۆڵەکە.',
    },
  },
  {
    id: 'relic_crown_pavilion',
    requiredClears: 60,
    rewardGems: 100,
    accent: '#FCE38A',
    glyph: 'pavilion',
    nameByLang: {
      en: 'Grand MarMar Pavilion',
      ar: 'جناح مرمر الأعظم',
      tr: 'Büyük MarMar Köşkü',
      de: 'Großer MarMar-Pavillon',
      ku: 'کۆشکی گەورەی مرمر',
    },
    noteByLang: {
      en: 'Clear 60 stages to restore the full sanctuary.',
      ar: 'أكمل 60 مرحلة لترميم جناح مرمر بالكامل.',
      tr: 'Köşkü tamamen restore etmek için 60 bölüm tamamla.',
      de: 'Schließe 60 Level ab, um den Pavillon zu restaurieren.',
      ku: '60 قۆناغ تەواو بکە بۆ نۆژەنکردنەوەی کۆشکەکە.',
    },
  },
];

export function countClaimableSanctuaryRelics(
  levelsCleared: number,
  claimedIds: string[] = []
): number {
  const claimed = new Set(claimedIds);
  return SANCTUARY_RELICS.filter(
    (r) => levelsCleared >= r.requiredClears && !claimed.has(r.id)
  ).length;
}
