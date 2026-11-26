import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  Loader2,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import {
  calculateZakat,
  fetchAsmaUlHusna,
  fetchDuaCategories,
  fetchDuasByCategory,
  fetchHadithCollections,
  fetchHadithPage,
  searchHadith,
} from '../services/api';
import {
  AsmaName,
  DuaCategory,
  DuaItem,
  HadithCollection,
  HadithItem,
  ZakatCalculationResult,
} from '../types/quran';

export type CompanionMode = 'duas' | 'names' | 'hadith' | 'zakat';

interface CompanionStudioProps {
  mode?: CompanionMode;
  onChangeMode?: (mode: CompanionMode) => void;
}

export default function CompanionStudio({
  mode: controlledMode,
  onChangeMode,
}: CompanionStudioProps) {
  const {
    lang,
    copy,
    duaCategoryName,
    localizeDuaRef,
    asmaMeaning,
    localizeHadithGrade,
    localizeCurrencyName,
    localizeCurrencyUnit,
  } = useI18n();
  const [internalMode, setInternalMode] = useState<CompanionMode>('duas');
  const mode = controlledMode ?? internalMode;
  const setMode = onChangeMode ?? setInternalMode;

  // Duas + Tasbih state
  const [duaCategories, setDuaCategories] = useState<DuaCategory[]>([]);
  const [selectedDuaCat, setSelectedDuaCat] = useState('morning');
  const [duasList, setDuasList] = useState<DuaItem[]>([]);
  const [loadingDuas, setLoadingDuas] = useState(true);
  const [tasbihCount, setTasbihCount] = useState(0);
  const [tasbihTarget, setTasbihTarget] = useState(33);

  // 99 Names state
  const [names, setNames] = useState<AsmaName[]>([]);
  const [nameQuery, setNameQuery] = useState('');
  const [loadingNames, setLoadingNames] = useState(false);

  // Hadith state
  const [collections, setCollections] = useState<HadithCollection[]>([]);
  const [selectedCollection, setSelectedCollection] = useState('bukhari');
  const [hadithPage, setHadithPage] = useState(1);
  const [hadithTotalPages, setHadithTotalPages] = useState(1);
  const [hadiths, setHadiths] = useState<HadithItem[]>([]);
  const [hadithSearchQuery, setHadithSearchQuery] = useState('');
  const [isHadithSearching, setIsHadithSearching] = useState(false);
  const [loadingHadith, setLoadingHadith] = useState(false);

  // Zakat state
  const [cash, setCash] = useState('100000');
  const [goldGrams, setGoldGrams] = useState('0');
  const [silverGrams, setSilverGrams] = useState('0');
  const [stocks, setStocks] = useState('0');
  const [businessGoods, setBusinessGoods] = useState('0');
  const [otherInvestments, setOtherInvestments] = useState('0');
  const [liabilities, setLiabilities] = useState('0');
  const [nisabStandard, setNisabStandard] = useState<'gold' | 'silver'>('gold');
  const [currency, setCurrency] = useState('DZD');
  const [zakatResult, setZakatResult] = useState<ZakatCalculationResult | null>(null);
  const [zakatLoading, setZakatLoading] = useState(false);
  const [zakatError, setZakatError] = useState<string | null>(null);

  useEffect(() => {
    fetchDuaCategories().then(setDuaCategories).catch(() => null);
  }, []);

  useEffect(() => {
    if (mode !== 'duas') return;
    setLoadingDuas(true);
    fetchDuasByCategory(selectedDuaCat)
      .then((res) => {
        setDuasList(res.duas);
        setLoadingDuas(false);
      })
      .catch(() => setLoadingDuas(false));
  }, [mode, selectedDuaCat]);

  useEffect(() => {
    if (mode !== 'names' || names.length > 0) return;
    setLoadingNames(true);
    fetchAsmaUlHusna()
      .then((res) => {
        setNames(res);
        setLoadingNames(false);
      })
      .catch(() => setLoadingNames(false));
  }, [mode, names.length]);

  useEffect(() => {
    if (mode !== 'hadith') return;
    if (collections.length === 0) {
      fetchHadithCollections().then(setCollections).catch(() => null);
    }
    if (isHadithSearching) return;

    setLoadingHadith(true);
    fetchHadithPage(selectedCollection, hadithPage, 8)
      .then((res) => {
        setHadiths(res.hadiths);
        setHadithTotalPages(res.total_pages);
        setLoadingHadith(false);
      })
      .catch(() => setLoadingHadith(false));
  }, [mode, selectedCollection, hadithPage, isHadithSearching, collections.length]);

  const filteredNames = useMemo(() => {
    const q = nameQuery.trim().toLowerCase();
    if (!q) return names;
    return names.filter((n) => {
      const arDesc = asmaMeaning(n.number, n.meaning).toLowerCase();
      if (lang === 'ar') {
        return n.arabic.includes(q) || arDesc.includes(q) || String(n.number) === q;
      }
      return (
        n.transliteration.toLowerCase().includes(q) ||
        n.english.toLowerCase().includes(q) ||
        n.meaning.toLowerCase().includes(q) ||
        arDesc.includes(q) ||
        n.arabic.includes(q) ||
        String(n.number) === q
      );
    });
  }, [names, nameQuery, lang, asmaMeaning]);

  const handleHadithSearch = async (e: FormEvent) => {
    e.preventDefault();
    const q = hadithSearchQuery.trim();
    if (!q) {
      setIsHadithSearching(false);
      return;
    }
    setIsHadithSearching(true);
    setLoadingHadith(true);
    try {
      const res = await searchHadith(q, selectedCollection);
      setHadiths(res.hadiths);
    } finally {
      setLoadingHadith(false);
    }
  };

  const handleCalculateZakat = async (e: FormEvent) => {
    e.preventDefault();
    setZakatLoading(true);
    setZakatError(null);
    try {
      const result = await calculateZakat({
        cash: Math.max(0, Number(cash) || 0),
        gold_grams: Math.max(0, Number(goldGrams) || 0),
        silver_grams: Math.max(0, Number(silverGrams) || 0),
        stocks: Math.max(0, Number(stocks) || 0),
        business_goods: Math.max(0, Number(businessGoods) || 0),
        other_investments: Math.max(0, Number(otherInvestments) || 0),
        liabilities: Math.max(0, Number(liabilities) || 0),
        nisab_standard: nisabStandard,
        currency,
      });
      setZakatResult(result);
    } catch {
      setZakatError(copy.companion.zakatError);
    } finally {
      setZakatLoading(false);
    }
  };

  const activeCollectionLabel = (key?: string, fallbackName?: string) => {
    if (!key) return fallbackName || '';
    const match = collections.find((c) => c.key === key);
    if (lang === 'ar' && match?.arabic_name) return match.arabic_name;
    return fallbackName || match?.name || key;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-6">
      <div className="rounded-2xl border border-violet-600/25 dark:border-violet-500/25 bg-gradient-to-r from-[#F6F2FE] via-white to-[#EEF8F4] dark:from-[#1A1527] dark:via-[#121C19] dark:to-[#10211B] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <p className="text-xs font-mono-tabular font-semibold text-violet-700 dark:text-violet-300">
            {copy.companion.kicker}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#171B19] dark:text-[#EDF2EF] mt-0.5">
            {copy.companion.title}
          </h1>
          <p className="text-sm text-[#5C6660] dark:text-[#98A69F] mt-1">
            {copy.companion.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#EAE8DF] dark:bg-[#182420] p-1">
          {(
            [
              {
                id: 'duas',
                label: copy.companion.tabDuas,
                activeClass: 'bg-gradient-to-r from-[#6D28D9] to-[#0F5E47] text-white shadow-sm',
              },
              {
                id: 'names',
                label: copy.companion.tabNames,
                activeClass: 'bg-gradient-to-r from-[#BE123C] to-[#D97706] text-white shadow-sm',
              },
              {
                id: 'hadith',
                label: copy.companion.tabHadith,
                activeClass: 'bg-gradient-to-r from-[#3730A3] to-[#0E7490] text-white shadow-sm',
              },
              {
                id: 'zakat',
                label: copy.companion.tabZakat,
                activeClass: 'bg-gradient-to-r from-[#0F766E] to-[#059669] text-white shadow-sm',
              },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                mode === item.id
                  ? item.activeClass
                  : 'text-[#5C6660] dark:text-[#98A69F] hover:text-[#171B19] dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {mode === 'duas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-2xl border border-violet-600/25 dark:border-violet-500/25 bg-gradient-to-br from-[#F7F3FF] via-white to-[#EEF9F5] dark:from-[#181426] dark:via-[#121C19] dark:to-[#0F1F1A] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-[#171B19] dark:text-[#EDF2EF]">
                  {copy.companion.tasbihTitle}
                </h2>
                <div className="flex items-center gap-1 text-xs font-mono-tabular">
                  {[33, 99, 100].map((target) => (
                    <button
                      key={target}
                      type="button"
                      onClick={() => setTasbihTarget(target)}
                      className={`px-2 py-1 rounded border cursor-pointer font-semibold ${
                        tasbihTarget === target
                          ? 'border-violet-700 bg-gradient-to-r from-[#6D28D9] to-[#4338CA] text-white'
                          : 'border-[#E5E2DA] dark:border-[#24352F] text-[#5C6660]'
                      }`}
                    >
                      {target}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-emerald-600/25 dark:border-emerald-500/25 bg-gradient-to-b from-[#EFFAF5] to-white dark:from-[#10221C] dark:to-[#0E1714] py-6 text-center">
                <p className="font-mono-tabular text-4xl font-semibold text-emerald-700 dark:text-emerald-400">
                  {tasbihCount}
                </p>
                <p className="text-xs text-violet-700 dark:text-violet-300 mt-1 font-mono-tabular font-medium">
                  {copy.companion.targetLabel}: {tasbihTarget} · {copy.companion.cyclesLabel}:{' '}
                  {Math.floor(tasbihCount / tasbihTarget)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTasbihCount((c) => c + 1)}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#6D28D9] via-[#0F5E47] to-[#0E7490] hover:opacity-95 py-3 text-sm font-semibold text-white shadow-sm cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>{copy.companion.countDhikr}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTasbihCount(0)}
                  aria-label={copy.companion.tasbihTitle}
                  className="rounded-lg border border-rose-500/30 bg-rose-50/70 dark:bg-rose-950/25 p-3 text-rose-700 dark:text-rose-300 hover:bg-rose-100 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-[#DCE5E0] dark:border-[#1E2B26] bg-white dark:bg-[#121C19] overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E5E2DA] dark:border-[#1E2B26] bg-gradient-to-r from-[#F4F0FC] to-[#EEF8F4] dark:from-[#171324] dark:to-[#10201A]">
                <h3 className="text-xs font-semibold text-violet-800 dark:text-violet-300">
                  {copy.companion.duaCategoriesTitle}
                </h3>
              </div>
              <div className="max-h-[420px] overflow-y-auto divide-y divide-[#E5E2DA]/60 dark:divide-[#1E2B26]">
                {duaCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedDuaCat(cat.id)}
                    className={`w-full flex items-center justify-between gap-2 px-5 py-3 text-start text-sm cursor-pointer transition-colors ${
                      selectedDuaCat === cat.id
                        ? 'bg-gradient-to-r from-emerald-500/12 to-cyan-500/10 font-semibold text-emerald-800 dark:text-emerald-300'
                        : 'text-[#171B19] dark:text-[#EDF2EF] hover:bg-[#FAF9F6] dark:hover:bg-[#16231F]'
                    }`}
                  >
                    <span className="truncate">{duaCategoryName(cat.id, cat.name)}</span>
                    <span className="font-mono-tabular text-xs text-cyan-700 dark:text-cyan-400 shrink-0">
                      {cat.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 rounded-2xl border border-[#DCE5E0] dark:border-[#1E2B26] bg-white dark:bg-[#121C19] divide-y divide-[#E5E2DA] dark:divide-[#1E2B26]">
            {loadingDuas ? (
              <div className="flex items-center justify-center py-16 text-sm text-[#5C6660] gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-emerald-700" />
                <span>{copy.companion.loadingDuas}</span>
              </div>
            ) : (
              duasList.map((dua, idx) => {
                const localizedRef = localizeDuaRef(dua.reference);
                const localizedCat = duaCategoryName(selectedDuaCat, dua.category || '');
                const cardTitle =
                  lang === 'en'
                    ? dua.title
                    : `${localizedCat} · ${copy.companion.duaPrefix} ${idx + 1}`;
                return (
                  <div key={dua.id} className="p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold text-[#171B19] dark:text-[#EDF2EF]">
                        {cardTitle}
                      </h3>
                      {localizedRef && (
                        <span className="rounded-md border border-amber-600/25 bg-amber-50 dark:bg-amber-950/30 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:text-amber-300">
                          {localizedRef}
                        </span>
                      )}
                    </div>
                    <p dir="rtl" lang="ar" className="font-quran text-2xl sm:text-3xl text-right leading-[2.1] text-[#171B19] dark:text-[#EDF2EF]">
                      {dua.arabic}
                    </p>
                    {lang !== 'ar' && dua.transliteration && (
                      <p dir="ltr" className="text-xs italic text-emerald-700 dark:text-emerald-400 text-left">
                        {dua.transliteration}
                      </p>
                    )}
                    {lang !== 'ar' && dua.translation && (
                      <p dir="ltr" className="text-sm leading-relaxed text-[#39423D] dark:text-[#C8D3CD] text-left">
                        {dua.translation}
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {mode === 'names' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-rose-600/25 dark:border-rose-500/25 bg-gradient-to-r from-[#FFF5F7] via-white to-[#FFF9EE] dark:from-[#211319] dark:via-[#121C19] dark:to-[#1C1810] px-5 py-4">
            <p className="text-sm font-semibold text-rose-900 dark:text-rose-200">
              {copy.companion.namesHeader}
            </p>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-rose-600 dark:text-rose-400" />
              <input
                type="search"
                value={nameQuery}
                onChange={(e) => setNameQuery(e.target.value)}
                placeholder={copy.companion.namesSearchPlaceholder}
                className="w-full rounded-lg border border-rose-600/30 dark:border-[#24352F] bg-white dark:bg-[#121C19] ps-9 pe-3 py-2 text-sm text-[#171B19] dark:text-[#EDF2EF]"
              />
            </div>
          </div>

          {loadingNames ? (
            <div className="py-16 text-center text-sm text-[#5C6660]">
              {copy.companion.loadingNames}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredNames.map((n, idx) => {
                const palette = [
                  {
                    card: 'border-emerald-600/30 bg-gradient-to-br from-emerald-50/70 to-white dark:border-emerald-500/25 dark:from-emerald-950/25 dark:to-[#101A16]',
                    accent: 'text-emerald-800 dark:text-emerald-300',
                  },
                  {
                    card: 'border-amber-600/30 bg-gradient-to-br from-amber-50/75 to-white dark:border-amber-500/25 dark:from-amber-950/25 dark:to-[#101A16]',
                    accent: 'text-amber-800 dark:text-amber-300',
                  },
                  {
                    card: 'border-cyan-600/30 bg-gradient-to-br from-cyan-50/75 to-white dark:border-cyan-500/25 dark:from-cyan-950/25 dark:to-[#101A16]',
                    accent: 'text-cyan-800 dark:text-cyan-300',
                  },
                  {
                    card: 'border-rose-600/30 bg-gradient-to-br from-rose-50/70 to-white dark:border-rose-500/25 dark:from-rose-950/25 dark:to-[#101A16]',
                    accent: 'text-rose-800 dark:text-rose-300',
                  },
                ][idx % 4];
                const arabicExplanation = asmaMeaning(n.number, n.meaning);
                const localizedTitle = n.english;
                return (
                  <div
                    key={n.number}
                    className={`rounded-xl border p-5 space-y-2.5 ${palette.card}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className={`font-mono-tabular text-xs font-semibold ${palette.accent}`}>
                        #{n.number}
                      </span>
                      <span dir="rtl" lang="ar" className={`font-quran text-3xl ${palette.accent}`}>
                        {n.arabic}
                      </span>
                    </div>
                    {lang === 'ar' ? (
                      <p dir="rtl" lang="ar" className="text-sm leading-relaxed text-[#39423D] dark:text-[#C8D3CD] text-right">
                        {arabicExplanation}
                      </p>
                    ) : (
                      <>
                        <p className="font-display text-lg font-semibold text-[#141B18] dark:text-[#EDF4F2]">
                          {n.transliteration}
                        </p>
                        <p className={`text-xs font-semibold ${palette.accent}`}>
                          {localizedTitle}
                        </p>
                        <p dir="ltr" className="text-xs leading-relaxed text-[#54605A] dark:text-[#98A69F] text-left">
                          {arabicExplanation}
                        </p>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {mode === 'hadith' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-indigo-600/25 dark:border-indigo-500/25 bg-gradient-to-r from-[#F2F4FF] via-white to-[#EFF8FA] dark:from-[#141628] dark:via-[#121C19] dark:to-[#0F1E22] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {collections.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => {
                    setIsHadithSearching(false);
                    setHadithSearchQuery('');
                    setSelectedCollection(c.key);
                    setHadithPage(1);
                  }}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold border cursor-pointer transition-all ${
                    selectedCollection === c.key
                      ? 'border-indigo-700 bg-gradient-to-r from-[#3730A3] to-[#0E7490] text-white shadow-xs'
                      : 'border-[#DCE5E0] dark:border-[#24352F] bg-white dark:bg-[#101A16] text-[#5C6660] dark:text-[#98A69F] hover:border-indigo-600/40'
                  }`}
                >
                  {lang === 'ar' ? c.arabic_name || c.name : c.name}
                </button>
              ))}
            </div>

            <form onSubmit={handleHadithSearch} className="flex items-center gap-2">
              <input
                type="search"
                value={hadithSearchQuery}
                onChange={(e) => setHadithSearchQuery(e.target.value)}
                placeholder={copy.companion.hadithSearchPlaceholder}
                className="rounded-lg border border-indigo-600/30 dark:border-[#24352F] bg-white dark:bg-[#0E1714] px-3 py-1.5 text-xs text-[#171B19] dark:text-[#EDF2EF]"
              />
              <button
                type="submit"
                className="rounded-lg bg-gradient-to-r from-[#3730A3] to-[#0E7490] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
              >
                {copy.companion.searchBtn}
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-[#DCE5E0] dark:border-[#1E2B26] bg-white dark:bg-[#121C19] divide-y divide-[#E5E2DA] dark:divide-[#1E2B26]">
            {loadingHadith ? (
              <div className="flex items-center justify-center py-16 text-sm text-[#5C6660] gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-indigo-700" />
                <span>{copy.companion.loadingHadith}</span>
              </div>
            ) : (
              hadiths.map((h) => {
                const localizedGrade = localizeHadithGrade(h.grade);
                const hadithNumberLabel = copy.companion.hadithPrefix.endsWith('#')
                  ? `${copy.companion.hadithPrefix}${h.hadithnumber}`
                  : `${copy.companion.hadithPrefix} #${h.hadithnumber}`;
                return (
                  <div key={h.id} className="p-6 space-y-3.5">
                    <p className="text-xs font-mono-tabular font-semibold text-indigo-700 dark:text-indigo-300">
                      {activeCollectionLabel(h.collection, h.collection_name || h.collection)} ·{' '}
                      {hadithNumberLabel}
                      {localizedGrade ? ` · ${localizedGrade}` : ''}
                    </p>
                    {lang === 'en' ? (
                      <>
                        {h.english && (
                          <p
                            dir="ltr"
                            className="text-lg sm:text-xl font-medium leading-relaxed text-[#141B18] dark:text-[#EDF4F2] text-left"
                          >
                            {h.english}
                          </p>
                        )}
                        {h.arabic && (
                          <p
                            dir="rtl"
                            lang="ar"
                            className="font-quran text-xl sm:text-2xl text-right leading-[2.05] text-[#3F4B45] dark:text-[#C8D3CD] pt-2.5 border-t border-[#EFECE3] dark:border-[#1D2B25]"
                          >
                            {h.arabic}
                          </p>
                        )}
                      </>
                    ) : (
                      h.arabic && (
                        <p
                          dir="rtl"
                          lang="ar"
                          className="font-quran text-2xl sm:text-[26px] text-right leading-[2.05] text-[#171B19] dark:text-[#EDF2EF]"
                        >
                          {h.arabic}
                        </p>
                      )
                    )}
                  </div>
                );
              })
            )}
          </div>

          {!isHadithSearching && hadithTotalPages > 1 && (
            <div className="flex items-center justify-between">
              <button
                type="button"
                disabled={hadithPage <= 1}
                onClick={() => setHadithPage((p) => p - 1)}
                className="rounded-lg border border-[#E5E2DA] dark:border-[#24352F] px-4 py-2 text-xs font-medium disabled:opacity-40 cursor-pointer"
              >
                {copy.companion.prevPage}
              </button>
              <span className="font-mono-tabular text-xs text-[#5C6660]">
                {copy.companion.pageLabel} {hadithPage} {copy.companion.ofLabel} {hadithTotalPages}
              </span>
              <button
                type="button"
                disabled={hadithPage >= hadithTotalPages}
                onClick={() => setHadithPage((p) => p + 1)}
                className="rounded-lg border border-[#E5E2DA] dark:border-[#24352F] px-4 py-2 text-xs font-medium disabled:opacity-40 cursor-pointer"
              >
                {copy.companion.nextPage}
              </button>
            </div>
          )}
        </div>
      )}

      {mode === 'zakat' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleCalculateZakat}
            className="lg:col-span-7 rounded-2xl border border-teal-600/25 dark:border-teal-500/25 bg-gradient-to-br from-[#F1FAF7] via-white to-[#F2F8FB] dark:from-[#0F201B] dark:via-[#121C19] dark:to-[#0F1E22] p-6 space-y-5"
          >
            <div className="border-b border-[#DCE8E2] dark:border-[#1E2B26] pb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#171B19] dark:text-[#EDF2EF]">
                  {copy.companion.zakatTitle}
                </h2>
                <p className="text-xs text-[#5C6660] dark:text-[#98A69F]">
                  {copy.companion.zakatSub}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F766E] to-[#059669] text-white shadow-xs">
                <Calculator className="h-5 w-5" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1.5 text-xs font-medium text-[#5C6660] dark:text-[#98A69F]">
                <span>{copy.companion.currency}</span>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full rounded-lg border border-[#D4E2DB] dark:border-[#24352F] bg-white dark:bg-[#0E1714] px-3 py-2 text-sm text-[#171B19] dark:text-[#EDF2EF]"
                >
                  {['DZD', 'SAR', 'AED', 'USD', 'EUR', 'GBP', 'MYR'].map((c) => (
                    <option key={c} value={c}>
                      {localizeCurrencyName(c)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1.5 text-xs font-medium text-[#5C6660] dark:text-[#98A69F]">
                <span>{copy.companion.nisabStandard}</span>
                <select
                  value={nisabStandard}
                  onChange={(e) => setNisabStandard(e.target.value as 'gold' | 'silver')}
                  className="w-full rounded-lg border border-[#D4E2DB] dark:border-[#24352F] bg-white dark:bg-[#0E1714] px-3 py-2 text-sm text-[#171B19] dark:text-[#EDF2EF]"
                >
                  <option value="gold">{copy.companion.nisabGoldOption}</option>
                  <option value="silver">{copy.companion.nisabSilverOption}</option>
                </select>
              </label>

              <label className="space-y-1.5 text-xs font-medium text-[#5C6660] dark:text-[#98A69F]">
                <span>{copy.companion.cash}</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={cash}
                  onChange={(e) => setCash(e.target.value)}
                  className="w-full rounded-lg border border-[#D4E2DB] dark:border-[#24352F] bg-white dark:bg-[#0E1714] px-3 py-2 text-sm font-mono-tabular text-[#171B19] dark:text-[#EDF2EF]"
                />
              </label>

              <label className="space-y-1.5 text-xs font-medium text-[#5C6660] dark:text-[#98A69F]">
                <span>{copy.companion.goldGrams}</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={goldGrams}
                  onChange={(e) => setGoldGrams(e.target.value)}
                  className="w-full rounded-lg border border-[#D4E2DB] dark:border-[#24352F] bg-white dark:bg-[#0E1714] px-3 py-2 text-sm font-mono-tabular text-[#171B19] dark:text-[#EDF2EF]"
                />
              </label>

              <label className="space-y-1.5 text-xs font-medium text-[#5C6660] dark:text-[#98A69F]">
                <span>{copy.companion.silverGrams}</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={silverGrams}
                  onChange={(e) => setSilverGrams(e.target.value)}
                  className="w-full rounded-lg border border-[#D4E2DB] dark:border-[#24352F] bg-white dark:bg-[#0E1714] px-3 py-2 text-sm font-mono-tabular text-[#171B19] dark:text-[#EDF2EF]"
                />
              </label>

              <label className="space-y-1.5 text-xs font-medium text-[#5C6660] dark:text-[#98A69F]">
                <span>{copy.companion.stocks}</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={stocks}
                  onChange={(e) => setStocks(e.target.value)}
                  className="w-full rounded-lg border border-[#D4E2DB] dark:border-[#24352F] bg-white dark:bg-[#0E1714] px-3 py-2 text-sm font-mono-tabular text-[#171B19] dark:text-[#EDF2EF]"
                />
              </label>

              <label className="space-y-1.5 text-xs font-medium text-[#5C6660] dark:text-[#98A69F]">
                <span>{copy.companion.businessGoods}</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={businessGoods}
                  onChange={(e) => setBusinessGoods(e.target.value)}
                  className="w-full rounded-lg border border-[#D4E2DB] dark:border-[#24352F] bg-white dark:bg-[#0E1714] px-3 py-2 text-sm font-mono-tabular text-[#171B19] dark:text-[#EDF2EF]"
                />
              </label>

              <label className="space-y-1.5 text-xs font-medium text-[#5C6660] dark:text-[#98A69F]">
                <span>{copy.companion.otherInvestments}</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={otherInvestments}
                  onChange={(e) => setOtherInvestments(e.target.value)}
                  className="w-full rounded-lg border border-[#D4E2DB] dark:border-[#24352F] bg-white dark:bg-[#0E1714] px-3 py-2 text-sm font-mono-tabular text-[#171B19] dark:text-[#EDF2EF]"
                />
              </label>

              <label className="sm:col-span-2 space-y-1.5 text-xs font-medium text-[#5C6660] dark:text-[#98A69F]">
                <span>{copy.companion.liabilities}</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={liabilities}
                  onChange={(e) => setLiabilities(e.target.value)}
                  className="w-full rounded-lg border border-[#D4E2DB] dark:border-[#24352F] bg-white dark:bg-[#0E1714] px-3 py-2 text-sm font-mono-tabular text-[#171B19] dark:text-[#EDF2EF]"
                />
              </label>
            </div>

            {zakatError && (
              <p className="text-xs text-rose-700 dark:text-rose-300">{zakatError}</p>
            )}

            <button
              type="submit"
              disabled={zakatLoading}
              className="rounded-lg bg-gradient-to-r from-[#0F766E] to-[#059669] hover:opacity-95 px-5 py-2.5 text-sm font-semibold text-white shadow-sm cursor-pointer disabled:opacity-50"
            >
              {zakatLoading ? copy.companion.calculating : copy.companion.calculateBtn}
            </button>
          </form>

          <div className="lg:col-span-5 rounded-2xl border border-amber-600/25 dark:border-amber-500/25 bg-gradient-to-br from-[#FFFBF2] via-white to-[#F2FAF6] dark:from-[#1B1710] dark:via-[#121C19] dark:to-[#10201A] p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-[#171B19] dark:text-[#EDF2EF] border-b border-[#E5E2DA] dark:border-[#1E2B26] pb-3">
              {copy.companion.assessmentTitle}
            </h3>

            {!zakatResult ? (
              <p className="text-sm text-[#5C6660] dark:text-[#98A69F] py-6">
                {copy.companion.zakatPrompt}
              </p>
            ) : (
              (() => {
                const unit = localizeCurrencyUnit(zakatResult.prices_used.currency);
                const standardLabel =
                  zakatResult.nisab_standard === 'silver'
                    ? copy.companion.nisabSilverOption
                    : copy.companion.nisabGoldOption;
                return (
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-medium text-teal-800 dark:text-teal-300">
                        {copy.companion.zakatDue} ({zakatResult.rate})
                      </p>
                      <p className="font-display text-3xl font-semibold font-mono-tabular text-emerald-700 dark:text-emerald-400 mt-0.5">
                        {Number(zakatResult.zakat_due).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}{' '}
                        {unit}
                      </p>
                      <p className="text-xs font-medium text-amber-800 dark:text-amber-300 mt-1">
                        {zakatResult.above_nisab
                          ? copy.companion.aboveNisab
                          : copy.companion.belowNisab}
                      </p>
                    </div>

                    <div className="border-t border-[#E5E2DA] dark:border-[#1E2B26] pt-3 space-y-2 text-xs font-mono-tabular">
                      <div className="flex justify-between gap-2">
                        <span className="text-[#5C6660] dark:text-[#98A69F]">{copy.companion.grossWealth}</span>
                        <span>
                          {zakatResult.breakdown.gross_wealth.toLocaleString()} {unit}
                        </span>
                      </div>
                      {zakatResult.breakdown.gold_value > 0 && (
                        <div className="flex justify-between gap-2">
                          <span className="text-[#5C6660] dark:text-[#98A69F]">{copy.companion.goldValue}</span>
                          <span>
                            {zakatResult.breakdown.gold_value.toLocaleString()} {unit}
                          </span>
                        </div>
                      )}
                      {zakatResult.breakdown.silver_value > 0 && (
                        <div className="flex justify-between gap-2">
                          <span className="text-[#5C6660] dark:text-[#98A69F]">{copy.companion.silverValue}</span>
                          <span>
                            {zakatResult.breakdown.silver_value.toLocaleString()} {unit}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between gap-2">
                        <span className="text-[#5C6660] dark:text-[#98A69F]">{copy.companion.liabilities}</span>
                        <span>
                          -{zakatResult.breakdown.liabilities.toLocaleString()} {unit}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2 font-semibold border-t border-[#E5E2DA]/60 dark:border-[#1E2B26] pt-2">
                        <span className="text-[#171B19] dark:text-[#EDF2EF]">{copy.companion.netWealth}</span>
                        <span className="text-emerald-700 dark:text-emerald-300">
                          {zakatResult.breakdown.net_zakatable_wealth.toLocaleString()} {unit}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#5C6660] dark:text-[#98A69F]">
                          {copy.companion.nisabLabel} ({standardLabel})
                        </span>
                        <span>
                          {Math.round(zakatResult.nisab_value).toLocaleString()} {unit}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#5C6660] dark:text-[#98A69F]">{copy.companion.goldPerGram}</span>
                        <span>
                          {zakatResult.prices_used.gold_price_per_gram.toLocaleString()} {unit}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#5C6660] dark:text-[#98A69F]">{copy.companion.silverPerGram}</span>
                        <span>
                          {zakatResult.prices_used.silver_price_per_gram.toLocaleString()} {unit}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-[#5C6660] dark:text-[#98A69F]">
                      {zakatResult.above_nisab
                        ? copy.companion.zakatAboveNote
                        : copy.companion.zakatBelowNote}
                    </p>
                  </div>
                );
              })()
            )}
          </div>
        </div>
      )}
    </div>
  );
}
