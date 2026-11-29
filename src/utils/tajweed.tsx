import { ReactNode } from 'react';

export type TajweedCategory =
  | 'ghunnah'
  | 'idgham'
  | 'ikhfa'
  | 'iqlab'
  | 'qalqalah'
  | 'madd'
  | 'silent';

export interface TajweedStyleMeta {
  className: string;
  highlightClassName: string;
  label: string;
  arabicName: string;
  category: TajweedCategory;
}

export const TAJWEED_STYLE_MAP: Record<string, TajweedStyleMeta> = {
  ghunnah: {
    className: 'text-emerald-700 dark:text-emerald-400',
    highlightClassName: 'bg-emerald-500/20 rounded px-0.5 text-emerald-800 dark:text-emerald-300',
    label: 'Ghunnah (Nasalization · 2 counts)',
    arabicName: 'غُنَّة',
    category: 'ghunnah',
  },
  ikhafa: {
    className: 'text-sky-700 dark:text-sky-400',
    highlightClassName: 'bg-sky-500/20 rounded px-0.5 text-sky-800 dark:text-sky-300',
    label: 'Ikhfa (Concealment)',
    arabicName: 'إِخْفَاء',
    category: 'ikhfa',
  },
  ikhafa_shafawi: {
    className: 'text-cyan-700 dark:text-cyan-300',
    highlightClassName: 'bg-cyan-500/20 rounded px-0.5 text-cyan-800 dark:text-cyan-200',
    label: 'Ikhfa Shafawi (Labial Concealment)',
    arabicName: 'إِخْفَاء شَفَوِي',
    category: 'ikhfa',
  },
  idgham_ghunnah: {
    className: 'text-teal-700 dark:text-teal-300',
    highlightClassName: 'bg-teal-500/20 rounded px-0.5 text-teal-800 dark:text-teal-200',
    label: 'Idgham with Ghunnah (Merging + Nasal)',
    arabicName: 'إِدْغَام بِغُنَّة',
    category: 'idgham',
  },
  idgham_wo_ghunnah: {
    className: 'text-slate-500 dark:text-slate-400',
    highlightClassName: 'bg-slate-500/20 rounded px-0.5 text-slate-800 dark:text-slate-200',
    label: 'Idgham without Ghunnah (Complete Merge)',
    arabicName: 'إِدْغَام بِلَا غُنَّة',
    category: 'idgham',
  },
  idgham_mutajanisayn: {
    className: 'text-teal-600 dark:text-teal-400',
    highlightClassName: 'bg-teal-500/20 rounded px-0.5 text-teal-800 dark:text-teal-200',
    label: 'Idgham Mutajanisayn',
    arabicName: 'إِدْغَام مُتَجَانِسَيْن',
    category: 'idgham',
  },
  idgham_mutaqaribayn: {
    className: 'text-teal-600 dark:text-teal-400',
    highlightClassName: 'bg-teal-500/20 rounded px-0.5 text-teal-800 dark:text-teal-200',
    label: 'Idgham Mutaqaribayn',
    arabicName: 'إِدْغَام مُتَقَارِبَيْن',
    category: 'idgham',
  },
  iqlab: {
    className: 'text-indigo-700 dark:text-indigo-400',
    highlightClassName: 'bg-indigo-500/20 rounded px-0.5 text-indigo-800 dark:text-indigo-300',
    label: 'Iqlab (Conversion to Meem)',
    arabicName: 'إِقْلَاب',
    category: 'iqlab',
  },
  qalaqah: {
    className: 'text-amber-700 dark:text-amber-400',
    highlightClassName: 'bg-amber-500/22 rounded px-0.5 text-amber-800 dark:text-amber-300',
    label: 'Qalqalah (Echoing Bounce)',
    arabicName: 'قَلْقَلَة',
    category: 'qalqalah',
  },
  madda_normal: {
    className: 'text-rose-700 dark:text-rose-400',
    highlightClassName: 'bg-rose-500/20 rounded px-0.5 text-rose-800 dark:text-rose-300',
    label: "Madd Tabi'i (Natural Elongation · 2 counts)",
    arabicName: 'مَدّ طَبِيعِي',
    category: 'madd',
  },
  madda_permissible: {
    className: 'text-pink-700 dark:text-pink-400',
    highlightClassName: 'bg-pink-500/20 rounded px-0.5 text-pink-800 dark:text-pink-300',
    label: "Madd Ja'iz Munfasil (2–5 counts)",
    arabicName: 'مَدّ جَائِز مُنْفَصِل',
    category: 'madd',
  },
  madda_obligatory: {
    className: 'text-red-700 dark:text-red-400',
    highlightClassName: 'bg-red-500/20 rounded px-0.5 text-red-800 dark:text-red-300',
    label: 'Madd Wajib Muttasil (4–5 counts)',
    arabicName: 'مَدّ وَاجِب مُتَّصِل',
    category: 'madd',
  },
  madda_obligatory_mottasel: {
    className: 'text-red-700 dark:text-red-400',
    highlightClassName: 'bg-red-500/20 rounded px-0.5 text-red-800 dark:text-red-300',
    label: 'Madd Wajib Muttasil (4–5 counts)',
    arabicName: 'مَدّ وَاجِب مُتَّصِل',
    category: 'madd',
  },
  madda_obligatory_monfasel: {
    className: 'text-pink-700 dark:text-pink-400',
    highlightClassName: 'bg-pink-500/20 rounded px-0.5 text-pink-800 dark:text-pink-300',
    label: "Madd Ja'iz Munfasil (4–5 counts)",
    arabicName: 'مَدّ جَائِز مُنْفَصِل',
    category: 'madd',
  },
  madda_necessary: {
    className: 'text-red-800 dark:text-red-300 font-semibold',
    highlightClassName: 'bg-red-500/25 rounded px-0.5 text-red-900 dark:text-red-200 font-semibold',
    label: 'Madd Lazim (Necessary · 6 counts)',
    arabicName: 'مَدّ لَازِم',
    category: 'madd',
  },
  ham_wasl: {
    className: 'text-stone-400 dark:text-stone-500',
    highlightClassName: 'bg-stone-500/20 rounded px-0.5 text-stone-600 dark:text-stone-300',
    label: 'Hamzat al-Wasl (Connecting / Silent when linked)',
    arabicName: 'هَمْزَةُ الْوَصْل',
    category: 'silent',
  },
  laam_shamsiyah: {
    className: 'text-stone-400 dark:text-stone-500',
    highlightClassName: 'bg-stone-500/20 rounded px-0.5 text-stone-600 dark:text-stone-300',
    label: 'Laam Shamsiyah (Assimilated / Silent Laam)',
    arabicName: 'لَام شَمْسِيَّة',
    category: 'silent',
  },
  silent: {
    className: 'text-stone-400 dark:text-stone-500',
    highlightClassName: 'bg-stone-500/20 rounded px-0.5 text-stone-600 dark:text-stone-300',
    label: 'Silent Letter',
    arabicName: 'حَرْف صَامِت',
    category: 'silent',
  },
  slnt: {
    className: 'text-stone-400 dark:text-stone-500',
    highlightClassName: 'bg-stone-500/20 rounded px-0.5 text-stone-600 dark:text-stone-300',
    label: 'Silent Letter',
    arabicName: 'حَرْف صَامِت',
    category: 'silent',
  },
};

export interface TajweedLegendItem {
  category: TajweedCategory;
  name: string;
  arabic: string;
  swatchClass: string;
  textClass: string;
  activeBtnClass: string;
}

export const TAJWEED_LEGEND: TajweedLegendItem[] = [
  {
    category: 'ghunnah',
    name: 'Ghunnah',
    arabic: 'غُنَّة',
    swatchClass: 'bg-emerald-600',
    textClass: 'text-emerald-700 dark:text-emerald-400',
    activeBtnClass: 'border-emerald-600 bg-emerald-600 text-white',
  },
  {
    category: 'idgham',
    name: 'Idgham',
    arabic: 'إِدْغَام',
    swatchClass: 'bg-teal-600',
    textClass: 'text-teal-700 dark:text-teal-300',
    activeBtnClass: 'border-teal-600 bg-teal-600 text-white',
  },
  {
    category: 'ikhfa',
    name: 'Ikhfa',
    arabic: 'إِخْفَاء',
    swatchClass: 'bg-sky-600',
    textClass: 'text-sky-700 dark:text-sky-400',
    activeBtnClass: 'border-sky-600 bg-sky-600 text-white',
  },
  {
    category: 'iqlab',
    name: 'Iqlab',
    arabic: 'إِقْلَاب',
    swatchClass: 'bg-indigo-600',
    textClass: 'text-indigo-700 dark:text-indigo-400',
    activeBtnClass: 'border-indigo-600 bg-indigo-600 text-white',
  },
  {
    category: 'qalqalah',
    name: 'Qalqalah',
    arabic: 'قَلْقَلَة',
    swatchClass: 'bg-amber-600',
    textClass: 'text-amber-700 dark:text-amber-400',
    activeBtnClass: 'border-amber-600 bg-amber-600 text-white',
  },
  {
    category: 'madd',
    name: 'Madd Elongation',
    arabic: 'مَدّ',
    swatchClass: 'bg-rose-600',
    textClass: 'text-rose-700 dark:text-rose-400',
    activeBtnClass: 'border-rose-600 bg-rose-600 text-white',
  },
  {
    category: 'silent',
    name: 'Silent / Wasl',
    arabic: 'صَامِت',
    swatchClass: 'bg-stone-500',
    textClass: 'text-stone-500 dark:text-stone-400',
    activeBtnClass: 'border-stone-600 bg-stone-600 text-white',
  },
];

export interface TajweedGuideRule {
  category: TajweedCategory;
  title: string;
  arabicTitle: string;
  timing: string;
  letters: string;
  description: string;
  howToApply: string;
  exampleMarkup: string;
  exampleRef: string;
  surahNumber: number;
  ayahNumber: number;
  exampleVerses: { surahNumber: number; ayahNumber: number }[];
  cardTint: string;
  badgeColor: string;
}

export const TAJWEED_GUIDE_RULES: TajweedGuideRule[] = [
  {
    category: 'ghunnah',
    title: 'Ghunnah (Nasal Resonance)',
    arabicTitle: 'الغُنَّة',
    timing: '2 Counts (Harakat)',
    letters: 'نّ · مّ (Noon & Meem Mushaddadah)',
    description:
      'A clear nasal sound resonating from the nasal passage (Al-Khayshum) whenever Noon or Meem carries a Shaddah.',
    howToApply:
      'Hold the vibration gently in the nose for two counts without forcing or exaggerating the mouth shape.',
    exampleMarkup:
      'قُلْ أَعُوذُ بِرَبِّ <rule class=ham_wasl>ٱ</rule><rule class=laam_shamsiyah>ل</rule><rule class=ghunnah>نَّ</rule>اسِ',
    exampleRef: 'An-Nas · 114:1',
    surahNumber: 114,
    ayahNumber: 1,
    exampleVerses: [{ surahNumber: 114, ayahNumber: 1 }],
    cardTint:
      'border-emerald-600/30 bg-gradient-to-br from-emerald-50/80 to-white dark:border-emerald-500/25 dark:from-emerald-950/30 dark:to-[#101A16]',
    badgeColor: 'text-emerald-700 dark:text-emerald-300',
  },
  {
    category: 'qalqalah',
    title: 'Qalqalah (Echoing Bounce)',
    arabicTitle: 'القَلْقَلَة',
    timing: 'Crisp Echo',
    letters: 'ق · ط · ب · ج · د (قُطْبُ جَدّ)',
    description:
      'A rebounding acoustic release produced when one of the five Qalqalah letters carries a Sukoon or is stopped upon.',
    howToApply:
      'Release the articulation point quickly with a natural echo—light mid-word (Sughra), stronger at verse stops (Kubra).',
    exampleMarkup:
      'قُلْ هُوَ <rule class=ham_wasl>ٱ</rule>للَّهُ أَحَ<rule class=qalaqah>دٌ</rule> · <rule class=ham_wasl>ٱ</rule>للَّهُ <rule class=ham_wasl>ٱ</rule><rule class=laam_shamsiyah>ل</rule>صَّمَ<rule class=qalaqah>دُ</rule>',
    exampleRef: 'Al-Ikhlas · 112:1–2',
    surahNumber: 112,
    ayahNumber: 1,
    exampleVerses: [
      { surahNumber: 112, ayahNumber: 1 },
      { surahNumber: 112, ayahNumber: 2 },
    ],
    cardTint:
      'border-amber-600/35 bg-gradient-to-br from-amber-50/85 to-white dark:border-amber-500/25 dark:from-amber-950/25 dark:to-[#101A16]',
    badgeColor: 'text-amber-700 dark:text-amber-300',
  },
  {
    category: 'ikhfa',
    title: 'Ikhfa Haqiqi & Shafawi',
    arabicTitle: 'الإِخْفَاء',
    timing: '2 Counts (Nasal)',
    letters: '15 letters after نْ/تنوين · ب after مْ',
    description:
      'A gentle concealment between clear pronunciation (Izhar) and full merging (Idgham) accompanied by a 2-count nasal Ghunnah.',
    howToApply:
      'Hover the tongue just shy of the next letter’s articulation point while letting the nasal hum carry smoothly.',
    exampleMarkup:
      'مِ<rule class=ikhafa>ن شَ</rule>رِّ مَا خَلَقَ · وَمِ<rule class=ikhafa>ن شَ</rule>رِّ غَاسِقٍ',
    exampleRef: 'Al-Falaq · 113:2–3',
    surahNumber: 113,
    ayahNumber: 2,
    exampleVerses: [
      { surahNumber: 113, ayahNumber: 2 },
      { surahNumber: 113, ayahNumber: 3 },
    ],
    cardTint:
      'border-sky-600/30 bg-gradient-to-br from-sky-50/80 to-white dark:border-sky-500/25 dark:from-sky-950/30 dark:to-[#101A16]',
    badgeColor: 'text-sky-700 dark:text-sky-300',
  },
  {
    category: 'idgham',
    title: 'Idgham (Merging Letters)',
    arabicTitle: 'الإِدْغَام',
    timing: '2 Counts (with Ghunnah) / 0 (without)',
    letters: 'ي · ر · م · ل · و · ن (يَرْمَلُون)',
    description:
      'Noon Sakinah or Tanween merges completely into the following letter from Yarmaloon—with nasalization for ينمو and clean merge for ل ر.',
    howToApply:
      'Bypass the Noon tip and step straight into the doubled second letter; hold the nasal hum only for ي ن م و.',
    exampleMarkup:
      'وَلَمْ يَكُ<rule class=idgham_wo_ghunnah>ن لَّ</rule>هُۥ كُفُوًا أَحَدٌ · خَيْ<rule class=idgham_ghunnah>رٌ مِّ</rule>نْ أَلْفِ شَهْرٍ',
    exampleRef: 'Al-Ikhlas · 112:4 / Al-Qadr · 97:3',
    surahNumber: 112,
    ayahNumber: 4,
    exampleVerses: [
      { surahNumber: 112, ayahNumber: 4 },
      { surahNumber: 97, ayahNumber: 3 },
    ],
    cardTint:
      'border-teal-600/30 bg-gradient-to-br from-teal-50/80 to-white dark:border-teal-500/25 dark:from-teal-950/30 dark:to-[#101A16]',
    badgeColor: 'text-teal-700 dark:text-teal-300',
  },
  {
    category: 'iqlab',
    title: 'Iqlab (Conversion to Meem)',
    arabicTitle: 'الإِقْلَاب',
    timing: '2 Counts',
    letters: 'نْ or Tanween followed by ب',
    description:
      'When Noon Sakinah or Tanween meets Baa (ب), the Noon sound turns into a concealed Meem with light lip contact and Ghunnah.',
    howToApply:
      'Close the lips lightly on a soft Meem for two counts before releasing cleanly into the Baa.',
    exampleMarkup:
      'كَلَّا لَيُ<rule class=iqlab>نۢبَ</rule>ذَنَّ فِى <rule class=ham_wasl>ٱ</rule>لْحُطَمَةِ',
    exampleRef: 'Al-Humazah · 104:4',
    surahNumber: 104,
    ayahNumber: 4,
    exampleVerses: [{ surahNumber: 104, ayahNumber: 4 }],
    cardTint:
      'border-indigo-600/30 bg-gradient-to-br from-indigo-50/80 to-white dark:border-indigo-500/25 dark:from-indigo-950/30 dark:to-[#101A16]',
    badgeColor: 'text-indigo-700 dark:text-indigo-300',
  },
  {
    category: 'madd',
    title: 'Madd (Vowel Elongations)',
    arabicTitle: 'أَحْكَامُ الْمَدّ',
    timing: '2, 4–5, or 6 Counts',
    letters: 'ا · و · ي (Madd Letters)',
    description:
      'Measured prolongation of vowel sounds—2 counts for natural Madd Tabi’i, 4–5 for Wajib/Ja’iz, and 6 counts for Madd Lazim.',
    howToApply:
      'Keep your vocal tone steady and proportional across counts without breaking breath or adding extra consonants.',
    exampleMarkup:
      'وَلَا <rule class=ham_wasl>ٱ</rule><rule class=laam_shamsiyah>ل</rule>ضَّ<rule class=madda_necessary>آ</rule>لِّ<rule class=madda_permissible>ي</rule>نَ',
    exampleRef: 'Al-Fatihah · 1:7',
    surahNumber: 1,
    ayahNumber: 7,
    exampleVerses: [{ surahNumber: 1, ayahNumber: 7 }],
    cardTint:
      'border-rose-600/30 bg-gradient-to-br from-rose-50/80 to-white dark:border-rose-500/25 dark:from-rose-950/25 dark:to-[#101A16]',
    badgeColor: 'text-rose-700 dark:text-rose-300',
  },
  {
    category: 'silent',
    title: 'Hamzat al-Wasl & Laam Shamsiyah',
    arabicTitle: 'هَمْزَةُ الْوَصْلِ وَاللَّامُ الشَّمْسِيَّة',
    timing: 'Silent when linked',
    letters: 'ٱ (Wasl) · ال الشمسية',
    description:
      'Letters shaded in stone gray are omitted in connected recitation—connecting directly from the preceding vowel into the next sounded consonant.',
    howToApply:
      'Do not pronounce Hamzat al-Wasl mid-phrase or Laam before sun letters; glide straight into the doubled letter.',
    exampleMarkup:
      'بِسْمِ <rule class=ham_wasl>ٱ</rule>للَّهِ <rule class=ham_wasl>ٱ</rule><rule class=laam_shamsiyah>ل</rule>رَّحْمَ<rule class=madda_normal>ـٰ</rule>نِ <rule class=ham_wasl>ٱ</rule><rule class=laam_shamsiyah>ل</rule>رَّحِيمِ',
    exampleRef: 'Al-Fatihah · 1:1',
    surahNumber: 1,
    ayahNumber: 1,
    exampleVerses: [{ surahNumber: 1, ayahNumber: 1 }],
    cardTint:
      'border-stone-500/30 bg-gradient-to-br from-stone-100/80 to-white dark:border-stone-600/30 dark:from-stone-900/40 dark:to-[#101A16]',
    badgeColor: 'text-stone-600 dark:text-stone-300',
  },
];

export function renderTajweedMarkup(
  input: string,
  keyPrefix: string,
  activeCategory?: TajweedCategory | null
): ReactNode[] {
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let tokenIdx = 0;
  const openTagRegex = /<rule\s+class=([a-zA-Z0-9_-]+)>/g;

  while (cursor < input.length) {
    openTagRegex.lastIndex = cursor;
    const match = openTagRegex.exec(input);
    if (!match) {
      const rest = input.slice(cursor).replace(/<\/rule>/g, '');
      if (rest) nodes.push(rest);
      break;
    }

    if (match.index > cursor) {
      const plain = input.slice(cursor, match.index).replace(/<\/rule>/g, '');
      if (plain) nodes.push(plain);
    }

    const ruleName = match[1];
    const contentStart = match.index + match[0].length;
    let depth = 1;
    let scan = contentStart;
    while (scan < input.length && depth > 0) {
      const nextOpen = input.indexOf('<rule', scan);
      const nextClose = input.indexOf('</rule>', scan);
      if (nextClose === -1) {
        scan = input.length;
        break;
      }
      if (nextOpen !== -1 && nextOpen < nextClose) {
        depth++;
        scan = nextOpen + 5;
      } else {
        depth--;
        if (depth === 0) {
          const inner = input.slice(contentStart, nextClose);
          const styleInfo = TAJWEED_STYLE_MAP[ruleName];
          const isMatched =
            activeCategory && styleInfo?.category === activeCategory;
          const spanClass = activeCategory
            ? isMatched
              ? styleInfo?.highlightClassName || ''
              : 'opacity-50'
            : styleInfo?.className || '';
          nodes.push(
            <span
              key={`${keyPrefix}-r-${tokenIdx++}`}
              className={spanClass}
              title={styleInfo?.label || ruleName}
            >
              {renderTajweedMarkup(inner, `${keyPrefix}-${tokenIdx}`, activeCategory)}
            </span>
          );
          cursor = nextClose + 7;
          break;
        }
        scan = nextClose + 7;
      }
    }

    if (depth > 0) {
      const remainder = input.slice(contentStart).replace(/<[^>]+>/g, '');
      if (remainder) nodes.push(remainder);
      break;
    }
  }

  return nodes;
}
