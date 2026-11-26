import {
  AsmaName,
  AyahAudioData,
  DuaCategory,
  DuaItem,
  GeocodeCity,
  HadithCollection,
  HadithItem,
  HijriTodayData,
  IslamicEventsData,
  JuzData,
  MushafPageData,
  MutashabihatEntry,
  MutashabihatSurahResponse,
  PrayerMethodOption,
  PrayerTimesData,
  QiblaData,
  SearchVerseHit,
  SurahDetail,
  SurahSummary,
  TafsirAyahData,
  TafsirKey,
  Verse,
  VerseWords,
  ZakatCalculationResult,
} from '../types/quran';

interface ApiEnvelope<T> {
  success: boolean;
  service?: string;
  data?: T;
  error?: string;
  message?: string;
}

const memoryCache = new Map<string, unknown>();

async function fetchGateway<T>(path: string, useClientCache = true): Promise<T> {
  if (useClientCache && memoryCache.has(path)) {
    return memoryCache.get(path) as T;
  }

  const response = await fetch(`/api/ummah/${path}`);
  const json = (await response.json()) as ApiEnvelope<T>;

  if (!response.ok || !json.success || json.data === undefined) {
    throw new Error(json.message || json.error || `Request failed (${response.status})`);
  }

  if (useClientCache) {
    memoryCache.set(path, json.data);
  }
  return json.data;
}

export async function fetchAllSurahs(): Promise<SurahSummary[]> {
  const data = await fetchGateway<{ total: number; surahs: SurahSummary[] }>('quran/surahs');
  return data.surahs;
}

export async function fetchSurahDetail(surahNumber: number): Promise<SurahDetail> {
  return fetchGateway<SurahDetail>(`quran/surah/${surahNumber}`);
}

export async function fetchMushafPage(pageNumber: number): Promise<MushafPageData> {
  return fetchGateway<MushafPageData>(`quran/page/${pageNumber}`);
}

export async function fetchSurahTajweedMap(
  surahNumber: number,
  pages?: [number, number]
): Promise<Record<string, string>> {
  if (!pages || pages.length < 2) return {};
  const [startPage, endPage] = pages;
  const maxPagesToBatch = Math.min(endPage, startPage + 19);
  const pageNums: number[] = [];
  for (let p = startPage; p <= maxPagesToBatch; p++) {
    pageNums.push(p);
  }
  const pageResults = await Promise.all(
    pageNums.map((p) => fetchMushafPage(p).catch(() => null))
  );
  const map: Record<string, string[]> = {};
  for (const page of pageResults) {
    if (!page) continue;
    for (const w of page.words) {
      if (w.surah_number !== surahNumber) continue;
      if (w.char_type_name === 'end') continue;
      const list = map[w.verse_key] || [];
      list.push(w.text_uthmani_tajweed || w.text_uthmani);
      map[w.verse_key] = list;
    }
  }
  const joined: Record<string, string> = {};
  for (const [k, tokens] of Object.entries(map)) {
    joined[k] = tokens.join(' ');
  }
  return joined;
}

export async function fetchSurahWords(surahNumber: number): Promise<{
  surah: number;
  total_verses: number;
  verses: VerseWords[];
}> {
  return fetchGateway(`quran/words/${surahNumber}`);
}

export async function fetchAyahWords(surahNumber: number, ayahNumber: number): Promise<VerseWords> {
  return fetchGateway<VerseWords>(`quran/words/${surahNumber}/${ayahNumber}`);
}

export async function fetchAyahAudio(surahNumber: number, ayahNumber: number): Promise<AyahAudioData> {
  return fetchGateway<AyahAudioData>(`quran/audio/${surahNumber}/${ayahNumber}`);
}

export async function fetchTafsirAyah(
  tafsirKey: TafsirKey,
  surahNumber: number,
  ayahNumber: number
): Promise<TafsirAyahData> {
  return fetchGateway<TafsirAyahData>(
    `tafsir/${tafsirKey}/surah/${surahNumber}/ayah/${ayahNumber}`
  );
}

export async function fetchMutashabihatBySurah(
  surahNumber: number,
  page = 1,
  limit = 20
): Promise<MutashabihatSurahResponse> {
  return fetchGateway<MutashabihatSurahResponse>(
    `quran/mutashabihat/${surahNumber}?page=${page}&limit=${limit}`
  );
}

export async function fetchRandomMutashabihat(): Promise<MutashabihatEntry> {
  return fetchGateway<MutashabihatEntry>('quran/mutashabihat/random', false);
}

export async function fetchJuz(juzNumber: number): Promise<JuzData> {
  return fetchGateway<JuzData>(`quran/juz/${juzNumber}`);
}

export async function searchQuran(query: string, limit = 25): Promise<{
  query: string;
  results_count: number;
  results: SearchVerseHit[];
}> {
  const encoded = encodeURIComponent(query.trim());
  return fetchGateway(`quran/search?q=${encoded}&limit=${limit}`, false);
}

export async function fetchRandomAyah(): Promise<{
  surah: {
    number: number;
    name_arabic: string;
    name_english: string;
    name_translation: string;
  };
  verse: Verse;
}> {
  return fetchGateway('quran/random', false);
}

export async function fetchTodayHijri(): Promise<HijriTodayData> {
  return fetchGateway<HijriTodayData>('today-hijri');
}

export async function fetchIslamicEvents(): Promise<IslamicEventsData> {
  return fetchGateway<IslamicEventsData>('islamic-events');
}

export async function fetchPrayerTimes(
  lat: number,
  lng: number,
  method = 'MuslimWorldLeague',
  madhab = 'Shafi'
): Promise<PrayerTimesData> {
  return fetchGateway<PrayerTimesData>(
    `prayer-times?lat=${lat}&lng=${lng}&method=${encodeURIComponent(method)}&madhab=${encodeURIComponent(madhab)}`,
    false
  );
}

export async function fetchPrayerMethods(): Promise<PrayerMethodOption[]> {
  const data = await fetchGateway<{ methods: PrayerMethodOption[] }>('prayer-times/methods');
  return data.methods;
}

export async function fetchQibla(lat: number, lng: number): Promise<QiblaData> {
  return fetchGateway<QiblaData>(`qibla?lat=${lat}&lng=${lng}`, false);
}

export async function searchCities(query: string, lang = 'en'): Promise<GeocodeCity[]> {
  const res = await fetch(
    `/api/geocode?q=${encodeURIComponent(query.trim())}&lang=${encodeURIComponent(lang)}`
  );
  if (!res.ok) return [];
  const data = (await res.json()) as { results?: GeocodeCity[] };
  return data.results || [];
}

export async function fetchDuaCategories(): Promise<DuaCategory[]> {
  const data = await fetchGateway<{ categories: DuaCategory[] }>('duas/categories');
  return data.categories;
}

export async function fetchDuasByCategory(categoryId: string): Promise<{
  category: DuaCategory;
  duas: DuaItem[];
}> {
  return fetchGateway(`duas/category/${encodeURIComponent(categoryId)}`);
}

export async function fetchAsmaUlHusna(): Promise<AsmaName[]> {
  const data = await fetchGateway<{ names: AsmaName[] }>('asma-ul-husna');
  return data.names;
}

export async function fetchHadithCollections(): Promise<HadithCollection[]> {
  const data = await fetchGateway<{ collections: HadithCollection[] }>('hadith/collections');
  return data.collections;
}

export async function fetchHadithPage(
  collection: string,
  page = 1,
  limit = 10
): Promise<{
  page: number;
  limit: number;
  total: number;
  total_pages: number;
  hadiths: HadithItem[];
}> {
  return fetchGateway(`hadith/${encodeURIComponent(collection)}?page=${page}&limit=${limit}`);
}

export async function searchHadith(
  query: string,
  collection?: string
): Promise<{
  query: string;
  total_found: number;
  hadiths: HadithItem[];
}> {
  const params = new URLSearchParams({ q: query.trim(), limit: '15' });
  if (collection) params.set('collection', collection);
  return fetchGateway(`hadith/search?${params.toString()}`, false);
}

export async function calculateZakat(payload: {
  cash?: number;
  gold_grams?: number;
  silver_grams?: number;
  stocks?: number;
  business_goods?: number;
  other_investments?: number;
  liabilities?: number;
  nisab_standard?: 'gold' | 'silver';
  currency?: string;
}): Promise<ZakatCalculationResult> {
  const response = await fetch('/api/ummah/zakat/calculate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = (await response.json()) as ApiEnvelope<ZakatCalculationResult>;
  if (!response.ok || !json.success || !json.data) {
    throw new Error(json.message || json.error || 'Zakat calculation failed.');
  }
  return json.data;
}
