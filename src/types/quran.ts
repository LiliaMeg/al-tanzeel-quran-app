export type AppTab = 'home' | 'mushaf' | 'hifz' | 'prayer' | 'companion';

export type TranslationKey =
  | 'sahih_international'
  | 'pickthall'
  | 'yusuf_ali'
  | 'french'
  | 'turkish'
  | 'indonesian'
  | 'urdu'
  | 'german'
  | 'spanish';

export const TRANSLATION_OPTIONS: { key: TranslationKey; label: string; language: string }[] = [
  { key: 'sahih_international', label: 'Sahih International', language: 'English' },
  { key: 'pickthall', label: 'Marmaduke Pickthall', language: 'English' },
  { key: 'yusuf_ali', label: 'Abdullah Yusuf Ali', language: 'English' },
  { key: 'french', label: 'French Translation', language: 'Français' },
  { key: 'turkish', label: 'Diyanet İşleri', language: 'Türkçe' },
  { key: 'indonesian', label: 'Indonesian Ministry', language: 'Bahasa' },
  { key: 'urdu', label: 'Urdu Translation', language: 'اردو' },
  { key: 'german', label: 'German Translation', language: 'Deutsch' },
  { key: 'spanish', label: 'Spanish Translation', language: 'Español' },
];

export type TafsirKey = 'ibn_kathir' | 'maarif' | 'muyassar' | 'ibn_kathir_ar';

export const TAFSIR_OPTIONS: { key: TafsirKey; label: string; author: string; dir: 'ltr' | 'rtl' }[] = [
  { key: 'ibn_kathir', label: 'Ibn Kathir (English)', author: 'Hafiz Ibn Kathir', dir: 'ltr' },
  { key: 'maarif', label: "Ma'arif al-Qur'an", author: 'Mufti Muhammad Shafi', dir: 'ltr' },
  { key: 'muyassar', label: 'Tafsir Al-Muyassar', author: 'King Fahd Complex (AR)', dir: 'rtl' },
  { key: 'ibn_kathir_ar', label: 'Tafsir Ibn Kathir (AR)', author: 'Hafiz Ibn Kathir', dir: 'rtl' },
];

export interface SurahSummary {
  number: number;
  name_arabic: string;
  name_english: string;
  name_complex?: string;
  name_translation: string;
  revelation_place: 'makkah' | 'madinah' | string;
  revelation_order: number;
  bismillah_pre: boolean;
  verses_count: number;
  pages?: [number, number];
}

export interface SurahAudioOption {
  reciter_id: number;
  reciter: string;
  style: string;
  surah_audio: string;
}

export interface Verse {
  verse_key: string;
  ayah: number;
  surah_name?: string;
  arabic: string;
  transliteration?: string;
  translations: Record<string, string>;
}

export interface SurahDetail {
  surah: SurahSummary;
  audio: SurahAudioOption[];
  total_verses: number;
  verses: Verse[];
}

export interface MushafPageWord {
  position: number;
  text_uthmani: string;
  text_uthmani_tajweed: string;
  line_number: number;
  char_type_name: 'word' | 'end' | string;
  verse_key: string;
  surah_number: number;
  ayah_number: number;
}

export interface MushafPageData {
  page: number;
  total_pages: number;
  lines_per_page: number;
  total_words: number;
  words: MushafPageWord[];
}

export interface WordToken {
  position: number;
  arabic: string;
  transliteration?: {
    text: string;
    language_name?: string;
  };
  translation: string;
  type?: string;
}

export interface VerseWords {
  surah: number;
  ayah: number;
  verse_key: string;
  word_count: number;
  words: WordToken[];
}

export interface AyahReciter {
  id: number;
  name: string;
  name_arabic?: string;
  style: string;
  audio_url: string;
}

export interface AyahAudioData {
  verse_key: string;
  surah: {
    number: number;
    name_arabic: string;
    name_english: string;
  };
  reciters: AyahReciter[];
}

export interface TafsirAyahData {
  verse_key: string;
  tafsir: {
    key: TafsirKey;
    name: string;
    language: string;
    author: string;
    text: string;
  };
}

export interface SimilarVerseRef {
  verse_key: string;
  surah: number;
  ayah: number;
  surah_name_arabic: string;
  surah_name_english: string;
  arabic: string;
  translation: string;
}

export interface MutashabihatEntry {
  verse_key: string;
  surah: number;
  ayah: number;
  surah_name_arabic: string;
  surah_name_english: string;
  arabic: string;
  translation: string;
  similar_verses: SimilarVerseRef[];
}

export interface MutashabihatSurahResponse {
  surah: number;
  surah_name_arabic: string;
  surah_name_english: string;
  total: number;
  page: number;
  limit: number;
  total_pages: number;
  verses: MutashabihatEntry[];
}

export interface SearchVerseHit {
  verse_key: string;
  surah_number: number;
  surah_name: string;
  ayah: number;
  arabic: string;
  transliteration?: string;
  matched_in: string;
  translation: string;
  translation_source?: string;
}

export interface HijriTodayData {
  gregorian: {
    date: string;
    formatted: string;
  };
  hijri: {
    date: string;
    formatted: string;
    month_name: string;
    month_name_arabic: string;
    year: number;
  };
}

export interface IslamicEventsData {
  current_hijri_date: HijriTodayData;
  next_event?: {
    name: string;
    hijri_date: string;
    month: number;
    day: number;
  };
  events: {
    month: number;
    day: number;
    name: string;
    description: string;
  }[];
}

export interface JuzData {
  juz_number: number;
  verses_mapping: Record<string, string>;
  total_verses: number;
  verses: Verse[];
}

export interface PrayerTimesData {
  date: string;
  timezone: string;
  location: { latitude: number; longitude: number };
  calculation_method: string;
  madhab: string;
  prayer_times: {
    imsak: string;
    fajr: string;
    sunrise: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
  };
  current_status?: {
    current_prayer?: string;
    next_prayer?: string;
    time_until_next?: string;
  };
}

export interface PrayerMethodOption {
  key: string;
  name: string;
  description: string;
}

export interface QiblaData {
  qibla_direction: number;
  compass_bearing: string;
  at_kaaba?: boolean;
  message?: string;
  location: { latitude: number; longitude: number };
  distance_km: number;
  distance_miles: number;
  note?: string;
}

export interface GeocodeCity {
  id: number;
  name: string;
  country?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

export interface DuaCategory {
  id: string;
  name: string;
  description: string;
  count: number;
}

export interface DuaItem {
  id: number | string;
  category: string;
  title: string;
  arabic: string;
  transliteration?: string;
  translation: string;
  reference?: string;
  virtue?: string;
}

export interface AsmaName {
  number: number;
  arabic: string;
  transliteration: string;
  english: string;
  meaning: string;
}

export interface HadithCollection {
  key: string;
  name: string;
  arabic_name: string;
  author: string;
  reliability: string;
  total_hadiths: number;
}

export interface HadithItem {
  id: string;
  collection: string;
  collection_name?: string;
  hadithnumber: number;
  arabic: string;
  english: string;
  narrator?: string;
  chapter?: string;
  grade?: string;
}

export interface ZakatCalculationResult {
  zakat_due: number;
  zakat_due_formatted: string;
  above_nisab: boolean;
  nisab_standard: string;
  nisab_value: number;
  nisab_gold_grams: number;
  nisab_silver_grams: number;
  rate: string;
  breakdown: {
    cash: number;
    gold_value: number;
    silver_value: number;
    stocks: number;
    business_goods: number;
    other_investments: number;
    gross_wealth: number;
    liabilities: number;
    net_zakatable_wealth: number;
  };
  note: string;
  prices_used: {
    currency: string;
    gold_price_per_gram: number;
    silver_price_per_gram: number;
    source: string;
  };
}

export type HifzStatus = 'needs_review' | 'familiar' | 'mastered';

export interface HifzRecord {
  status: HifzStatus;
  updatedAt: number;
}

export interface BookmarkEntry {
  verseKey: string;
  surahNumber: number;
  surahName: string;
  ayah: number;
  arabic: string;
  translation: string;
  savedAt: number;
}

export interface ActiveAudioTrack {
  verseKey: string;
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  audioUrl: string;
  reciterName: string;
  isFullSurah?: boolean;
}
