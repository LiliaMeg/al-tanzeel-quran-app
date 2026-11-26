import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Layers,
  Loader2,
  NotebookPen,
  Play,
  Search,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import {
  fetchAyahAudio,
  fetchAyahWords,
  fetchJuz,
  fetchSurahDetail,
  fetchSurahTajweedMap,
  fetchSurahWords,
} from '../services/api';
import {
  ActiveAudioTrack,
  BookmarkEntry,
  SurahDetail,
  SurahSummary,
  TRANSLATION_OPTIONS,
  TranslationKey,
  Verse,
  VerseWords,
} from '../types/quran';
import {
  renderTajweedMarkup,
  TAJWEED_LEGEND,
  TajweedCategory,
} from '../utils/tajweed';

interface ReaderStudioProps {
  surahs: SurahSummary[];
  activeSurahNumber: number;
  scrollToAyah: number | null;
  onClearScrollTarget: () => void;
  onSelectSurah: (surahNumber: number) => void;
  translationKey: TranslationKey;
  onChangeTranslation: (key: TranslationKey) => void;
  selectedReciterId: number;
  onChangeReciter: (id: number) => void;
  bookmarks: BookmarkEntry[];
  onToggleBookmark: (entry: BookmarkEntry) => void;
  notes: Record<string, string>;
  onSaveNote: (verseKey: string, note: string) => void;
  activeTrack: ActiveAudioTrack | null;
  onPlayTrack: (track: ActiveAudioTrack) => void;
  onOpenTafsir: (payload: {
    surahNumber: number;
    surahName: string;
    ayahNumber: number;
    verseKey: string;
    arabic: string;
    translation: string;
  }) => void;
  onRegisterAudioNavigator: (nav: {
    onPrev: () => void;
    onNext: () => void;
    hasPrev: boolean;
    hasNext: boolean;
  } | null) => void;
}

export default function ReaderStudio({
  surahs,
  activeSurahNumber,
  scrollToAyah,
  onClearScrollTarget,
  onSelectSurah,
  translationKey,
  onChangeTranslation,
  selectedReciterId,
  onChangeReciter,
  bookmarks,
  onToggleBookmark,
  notes,
  onSaveNote,
  activeTrack,
  onPlayTrack,
  onOpenTafsir,
  onRegisterAudioNavigator,
}: ReaderStudioProps) {
  const {
    lang,
    isRtl,
    copy,
    surahTitle,
    revelationLabel,
    localizeReciterName,
    localizeTranslationLabel,
  } = useI18n();
  const [navTab, setNavTab] = useState<'surah' | 'juz'>('surah');
  const [sidebarQuery, setSidebarQuery] = useState('');
  const [revelationFilter, setRevelationFilter] = useState<'all' | 'makkah' | 'madinah'>('all');
  const [surahDetail, setSurahDetail] = useState<SurahDetail | null>(null);
  const [loadingSurah, setLoadingSurah] = useState(true);
  const [errorSurah, setErrorSurah] = useState<string | null>(null);

  const [showTransliteration, setShowTransliteration] = useState(false);
  const [showTranslation, setShowTranslation] = useState(lang !== 'ar');
  const [tajweedEnabled, setTajweedEnabled] = useState(true);
  const [tajweedMap, setTajweedMap] = useState<Record<string, string>>({});
  const [highlightTajweed, setHighlightTajweed] = useState<TajweedCategory | null>(null);
  const [globalWordByWord, setGlobalWordByWord] = useState(false);
  const [surahWordsMap, setSurahWordsMap] = useState<Record<string, VerseWords>>({});
  const [loadingWords, setLoadingWords] = useState<Record<string, boolean>>({});
  const [expandedWords, setExpandedWords] = useState<Record<string, boolean>>({});

  const [editingNoteKey, setEditingNoteKey] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [juzLoading, setJuzLoading] = useState<number | null>(null);

  const verseRefs = useRef<Record<number, HTMLDivElement | null>>({});

  useEffect(() => {
    setShowTranslation(lang !== 'ar');
    if (lang === 'ar') {
      setShowTransliteration(false);
    }
  }, [lang]);

  useEffect(() => {
    let cancelled = false;
    setLoadingSurah(true);
    setErrorSurah(null);
    setExpandedWords({});
    setSurahWordsMap({});
    setTajweedMap({});

    fetchSurahDetail(activeSurahNumber)
      .then((detail) => {
        if (!cancelled) {
          setSurahDetail(detail);
          setLoadingSurah(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorSurah(err instanceof Error ? err.message : 'Unable to load surah.');
          setLoadingSurah(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeSurahNumber]);

  useEffect(() => {
    if (!tajweedEnabled || !surahDetail) return;
    const surahMeta = surahs.find((s) => s.number === activeSurahNumber);
    if (!surahMeta?.pages) return;
    let cancelled = false;
    fetchSurahTajweedMap(activeSurahNumber, surahMeta.pages)
      .then((map) => {
        if (!cancelled) setTajweedMap(map);
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, [tajweedEnabled, activeSurahNumber, surahDetail, surahs]);

  useEffect(() => {
    if (!globalWordByWord || !surahDetail) return;
    let cancelled = false;
    fetchSurahWords(activeSurahNumber)
      .then((res) => {
        if (cancelled) return;
        const nextMap: Record<string, VerseWords> = {};
        for (const vw of res.verses) {
          nextMap[vw.verse_key] = vw;
        }
        setSurahWordsMap((prev) => ({ ...prev, ...nextMap }));
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, [globalWordByWord, activeSurahNumber, surahDetail]);

  useEffect(() => {
    if (!loadingSurah && scrollToAyah && verseRefs.current[scrollToAyah]) {
      verseRefs.current[scrollToAyah]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      onClearScrollTarget();
    }
  }, [loadingSurah, scrollToAyah, onClearScrollTarget]);

  const playSpecificAyah = async (verse: Verse) => {
    if (!surahDetail) return;
    try {
      const audio = await fetchAyahAudio(surahDetail.surah.number, verse.ayah);
      const reciter =
        audio.reciters.find((r) => r.id === selectedReciterId) || audio.reciters[0];
      if (!reciter) return;
      onPlayTrack({
        verseKey: verse.verse_key,
        surahNumber: surahDetail.surah.number,
        surahName: surahTitle(surahDetail.surah),
        ayahNumber: verse.ayah,
        audioUrl: reciter.audio_url,
        reciterName: localizeReciterName(reciter.name),
      });
    } catch {
      // Audio error handled gracefully
    }
  };

  useEffect(() => {
    if (!surahDetail || !activeTrack || activeTrack.isFullSurah || activeTrack.surahNumber !== surahDetail.surah.number) {
      onRegisterAudioNavigator(null);
      return;
    }

    const currentIdx = surahDetail.verses.findIndex(
      (v) => v.verse_key === activeTrack.verseKey
    );
    if (currentIdx < 0) {
      onRegisterAudioNavigator(null);
      return;
    }

    onRegisterAudioNavigator({
      hasPrev: currentIdx > 0,
      hasNext: currentIdx < surahDetail.verses.length - 1,
      onPrev: () => {
        if (currentIdx > 0) {
          playSpecificAyah(surahDetail.verses[currentIdx - 1]);
        }
      },
      onNext: () => {
        if (currentIdx < surahDetail.verses.length - 1) {
          playSpecificAyah(surahDetail.verses[currentIdx + 1]);
        }
      },
    });
  }, [activeTrack, surahDetail, selectedReciterId]);

  const filteredSidebarSurahs = useMemo(() => {
    const q = sidebarQuery.trim().toLowerCase();
    return surahs.filter((s) => {
      if (revelationFilter !== 'all' && s.revelation_place !== revelationFilter) {
        return false;
      }
      if (!q) return true;
      return (
        s.name_english.toLowerCase().includes(q) ||
        s.name_translation.toLowerCase().includes(q) ||
        s.name_arabic.includes(q) ||
        String(s.number) === q
      );
    });
  }, [surahs, sidebarQuery, revelationFilter]);

  const toggleAyahWords = async (verse: Verse) => {
    const isOpen = !!expandedWords[verse.verse_key];
    if (isOpen) {
      setExpandedWords((prev) => ({ ...prev, [verse.verse_key]: false }));
      return;
    }
    setExpandedWords((prev) => ({ ...prev, [verse.verse_key]: true }));
    if (!surahWordsMap[verse.verse_key] && surahDetail) {
      setLoadingWords((prev) => ({ ...prev, [verse.verse_key]: true }));
      try {
        const vw = await fetchAyahWords(surahDetail.surah.number, verse.ayah);
        setSurahWordsMap((prev) => ({ ...prev, [verse.verse_key]: vw }));
      } finally {
        setLoadingWords((prev) => ({ ...prev, [verse.verse_key]: false }));
      }
    }
  };

  const handlePlayFullSurah = () => {
    if (!surahDetail) return;
    const audioOpt =
      surahDetail.audio.find((a) => a.reciter_id === selectedReciterId) ||
      surahDetail.audio[0];
    if (!audioOpt) return;
    onPlayTrack({
      verseKey: `${surahDetail.surah.number}:full`,
      surahNumber: surahDetail.surah.number,
      surahName: surahTitle(surahDetail.surah),
      ayahNumber: 1,
      audioUrl: audioOpt.surah_audio,
      reciterName: localizeReciterName(audioOpt.reciter),
      isFullSurah: true,
    });
  };

  const handleJumpToJuz = async (juzNumber: number) => {
    setJuzLoading(juzNumber);
    try {
      const juz = await fetchJuz(juzNumber);
      const firstSurahKey = Object.keys(juz.verses_mapping)
        .map(Number)
        .sort((a, b) => a - b)[0];
      if (firstSurahKey) {
        onSelectSurah(firstSurahKey);
      }
    } finally {
      setJuzLoading(null);
    }
  };

  const recitersList = surahDetail?.audio || [];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 pb-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-4 xl:col-span-3 rounded-2xl border border-[#E5E2DA] dark:border-[#1E2B26] bg-white dark:bg-[#121C19] overflow-hidden lg:sticky lg:top-20">
          <div className="p-4 border-b border-[#E5E2DA] dark:border-[#1E2B26] space-y-3">
            <div className="flex items-center gap-1 rounded-lg bg-[#F3F1EC] dark:bg-[#182420] p-1">
              <button
                type="button"
                onClick={() => setNavTab('surah')}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  navTab === 'surah'
                    ? 'bg-white dark:bg-[#121C19] text-[#171B19] dark:text-[#EDF2EF] shadow-xs'
                    : 'text-[#5C6660] dark:text-[#98A69F]'
                }`}
              >
                {copy.reader.surahsTab}
              </button>
              <button
                type="button"
                onClick={() => setNavTab('juz')}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  navTab === 'juz'
                    ? 'bg-white dark:bg-[#121C19] text-[#171B19] dark:text-[#EDF2EF] shadow-xs'
                    : 'text-[#5C6660] dark:text-[#98A69F]'
                }`}
              >
                {copy.reader.juzsTab}
              </button>
            </div>

            {navTab === 'surah' && (
              <>
                <div className="relative">
                  <Search className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#78837C]" />
                  <input
                    type="search"
                    value={sidebarQuery}
                    onChange={(e) => setSidebarQuery(e.target.value)}
                    placeholder={copy.reader.findSurahPlaceholder}
                    aria-label={copy.reader.findSurahPlaceholder}
                    className="w-full rounded-lg border border-[#E5E2DA] dark:border-[#24352F] bg-[#FAF9F6] dark:bg-[#0E1714] ps-8 pe-3 py-1.5 text-xs text-[#171B19] dark:text-[#EDF2EF] placeholder:text-[#78837C] focus:outline-none focus:border-emerald-700"
                  />
                </div>
                <div className="flex items-center gap-1 text-xs">
                  {(['all', 'makkah', 'madinah'] as const).map((rev) => (
                    <button
                      key={rev}
                      type="button"
                      onClick={() => setRevelationFilter(rev)}
                      className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                        revelationFilter === rev
                          ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                          : 'text-[#5C6660] dark:text-[#98A69F] hover:bg-[#F3F1EC] dark:hover:bg-[#182420]'
                      }`}
                    >
                      {rev === 'all'
                        ? copy.reader.filterAll
                        : rev === 'makkah'
                        ? copy.reader.filterMakki
                        : copy.reader.filterMadani}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="max-h-[340px] lg:max-h-[calc(100vh-15rem)] overflow-y-auto divide-y divide-[#E5E2DA]/60 dark:divide-[#1E2B26]/70">
            {navTab === 'surah' ? (
              filteredSidebarSurahs.map((s) => {
                const selected = s.number === activeSurahNumber;
                return (
                  <button
                    key={s.number}
                    type="button"
                    onClick={() => onSelectSurah(s.number)}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-start transition-colors cursor-pointer ${
                      selected
                        ? 'bg-emerald-800/8 dark:bg-emerald-500/12'
                        : 'hover:bg-[#FAF9F6] dark:hover:bg-[#16231F]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`font-mono-tabular text-xs w-6 text-center ${
                          selected
                            ? 'font-semibold text-emerald-800 dark:text-emerald-400'
                            : 'text-[#78837C]'
                        }`}
                      >
                        {s.number}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#171B19] dark:text-[#EDF2EF] truncate">
                          {surahTitle(s)}
                        </p>
                        <p className="text-xs text-[#5C6660] dark:text-[#98A69F] truncate">
                          {s.verses_count} {copy.reader.versesLabel}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-[#5C6660] dark:text-[#98A69F] shrink-0">
                      {revelationLabel(s.revelation_place)}
                    </span>
                  </button>
                );
              })
            ) : (
              <div className="grid grid-cols-3 gap-2 p-3">
                {Array.from({ length: 30 }, (_, i) => i + 1).map((juzNum) => (
                  <button
                    key={juzNum}
                    type="button"
                    onClick={() => handleJumpToJuz(juzNum)}
                    className="rounded-lg border border-[#E5E2DA] dark:border-[#24352F] py-2.5 text-center text-xs font-mono-tabular text-[#171B19] dark:text-[#EDF2EF] hover:border-emerald-700/50 hover:bg-[#FAF9F6] dark:hover:bg-[#182420] cursor-pointer"
                  >
                    {juzLoading === juzNum ? '...' : `${copy.reader.juzLabel} ${juzNum}`}
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        <main className="lg:col-span-8 xl:col-span-9 space-y-6">
          <div className="rounded-2xl border border-emerald-700/25 dark:border-emerald-500/20 bg-gradient-to-br from-white via-[#FBF9F3] to-emerald-50/45 dark:from-[#121C19] dark:via-[#111B1D] dark:to-[#10211B] p-5 sm:p-6 space-y-5 shadow-xs">
            {loadingSurah ? (
              <div className="flex items-center gap-2.5 py-6 text-sm text-[#5C6660] dark:text-[#98A69F]">
                <Loader2 className="h-4 w-4 animate-spin text-emerald-700 dark:text-emerald-400" />
                <span>
                  {copy.reader.loadingSurah} {activeSurahNumber}...
                </span>
              </div>
            ) : errorSurah || !surahDetail ? (
              <div className="py-4 text-sm text-amber-800 dark:text-amber-300">
                {errorSurah || copy.reader.surahLoadError}
              </div>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E2DA] dark:border-[#1E2B26] pb-5">
                  <div>
                    <p className="text-xs font-mono-tabular font-semibold text-[#0E7490] dark:text-cyan-300">
                      {copy.reader.surahLabel} {surahDetail.surah.number} ·{' '}
                      {revelationLabel(surahDetail.surah.revelation_place)} ·{' '}
                      {surahDetail.surah.verses_count} {copy.reader.versesLabel}
                    </p>
                    <div className="mt-1 flex items-baseline gap-4">
                      <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#171B19] dark:text-[#EDF2EF]">
                        {surahTitle(surahDetail.surah)}
                      </h1>
                    </div>
                    {lang !== 'ar' && (
                      <p className="text-sm text-[#5C6660] dark:text-[#98A69F]">
                        {surahDetail.surah.name_translation}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={activeSurahNumber <= 1}
                      onClick={() => onSelectSurah(activeSurahNumber - 1)}
                      aria-label={copy.pageView.prev}
                      className="tactile-btn rounded-lg border border-[#E5E2DA] dark:border-[#24352F] bg-white dark:bg-[#101A16] p-2 text-[#5C6660] dark:text-[#98A69F] hover:text-[#171B19] dark:hover:text-white disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                    >
                      {isRtl ? (
                        <ChevronRight className="h-4 w-4" />
                      ) : (
                        <ChevronLeft className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handlePlayFullSurah}
                      className="tactile-btn inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#0F5E47] to-[#0E7490] hover:opacity-95 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>{copy.reader.playSurah}</span>
                    </button>
                    <button
                      type="button"
                      disabled={activeSurahNumber >= 114}
                      onClick={() => onSelectSurah(activeSurahNumber + 1)}
                      aria-label={copy.pageView.next}
                      className="tactile-btn rounded-lg border border-[#E5E2DA] dark:border-[#24352F] bg-white dark:bg-[#101A16] p-2 text-[#5C6660] dark:text-[#98A69F] hover:text-[#171B19] dark:hover:text-white disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                    >
                      {isRtl ? (
                        <ChevronLeft className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {(lang !== 'ar' || showTranslation) && (
                    <label className="flex flex-wrap sm:flex-nowrap items-center gap-2 text-xs text-[#5C6660] dark:text-[#98A69F] max-w-full min-w-0">
                      <span className="shrink-0">{copy.reader.translationLabel}</span>
                      <select
                        value={translationKey}
                        onChange={(e) => onChangeTranslation(e.target.value as TranslationKey)}
                        className="min-w-0 max-w-full rounded-lg border border-[#E5E2DA] dark:border-[#24352F] bg-white dark:bg-[#0E1714] px-2.5 py-1.5 text-xs font-medium text-[#171B19] dark:text-[#EDF2EF]"
                      >
                        {TRANSLATION_OPTIONS.map((t) => (
                          <option key={t.key} value={t.key}>
                            {localizeTranslationLabel(t.key, t.label, t.language)}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}

                  {lang === 'ar' && (
                    <button
                      type="button"
                      onClick={() => setShowTranslation((v) => !v)}
                      className={`tactile-btn rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        showTranslation
                          ? 'border-emerald-700 bg-emerald-700 text-white'
                          : 'border-[#E5E2DA] dark:border-[#24352F] bg-white dark:bg-[#101A16] text-[#5C6660] dark:text-[#98A69F] hover:text-[#171B19] dark:hover:text-white'
                      }`}
                    >
                      {showTranslation ? copy.reader.hideTranslation : copy.reader.showTranslation}
                    </button>
                  )}

                  <label className="flex items-center gap-2 text-xs text-[#5C6660] dark:text-[#98A69F]">
                    <span>{copy.reader.reciterLabel}</span>
                    <select
                      value={selectedReciterId}
                      onChange={(e) => onChangeReciter(Number(e.target.value))}
                      className="rounded-lg border border-[#E5E2DA] dark:border-[#24352F] bg-white dark:bg-[#0E1714] px-2.5 py-1.5 text-xs font-medium text-[#171B19] dark:text-[#EDF2EF] max-w-[220px]"
                    >
                      {recitersList.map((r) => (
                        <option key={r.reciter_id} value={r.reciter_id}>
                          {localizeReciterName(r.reciter)}
                        </option>
                      ))}
                    </select>
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setTajweedEnabled((v) => !v);
                      setHighlightTajweed(null);
                    }}
                    className={`tactile-btn inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      tajweedEnabled
                        ? 'border-rose-600 bg-gradient-to-r from-rose-600 to-amber-600 text-white shadow-xs'
                        : 'border-[#E5E2DA] dark:border-[#24352F] bg-white dark:bg-[#101A16] text-[#5C6660] dark:text-[#98A69F]'
                    }`}
                  >
                    <span>{tajweedEnabled ? copy.reader.tajweedOn : copy.reader.tajweedOff}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setGlobalWordByWord((v) => !v)}
                    className={`tactile-btn inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      globalWordByWord
                        ? 'border-cyan-600 bg-cyan-600 text-white'
                        : 'border-[#E5E2DA] dark:border-[#24352F] bg-white dark:bg-[#101A16] text-[#5C6660] dark:text-[#98A69F] hover:text-[#171B19] dark:hover:text-white'
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>{copy.reader.wordByWordAll}</span>
                  </button>

                  {lang !== 'ar' && (
                    <button
                      type="button"
                      onClick={() => setShowTransliteration((v) => !v)}
                      className={`tactile-btn rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        showTransliteration
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-[#E5E2DA] dark:border-[#24352F] bg-white dark:bg-[#101A16] text-[#5C6660] dark:text-[#98A69F] hover:text-[#171B19] dark:hover:text-white'
                      }`}
                    >
                      {copy.reader.transliteration}
                    </button>
                  )}
                </div>

                {tajweedEnabled && Object.keys(tajweedMap).length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#E5E2DA]/70 dark:border-[#1E2B26] text-xs">
                    <span className="font-semibold text-[#5C6660] dark:text-[#98A69F] me-1">
                      {copy.reader.tajweedFilter}
                    </span>
                    {TAJWEED_LEGEND.map((item) => {
                      const active = highlightTajweed === item.category;
                      return (
                        <button
                          key={item.category}
                          type="button"
                          onClick={() =>
                            setHighlightTajweed((prev) =>
                              prev === item.category ? null : item.category
                            )
                          }
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                            active
                              ? item.activeBtnClass
                              : 'border-[#DFDBD0] dark:border-[#24352F] bg-white/80 dark:bg-[#0E1714] text-[#171B19] dark:text-[#EDF2EF]'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`h-2 w-2 rounded-full ${active ? 'bg-white' : item.swatchClass}`}
                          />
                          <span>{copy.tajweedStudio.legendNames[item.category]}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>

          {!loadingSurah && surahDetail && (
            <div className="rounded-2xl border border-[#E5E2DA] dark:border-[#1E2B26] bg-white dark:bg-[#121C19] divide-y divide-[#E5E2DA] dark:divide-[#1E2B26] shadow-xs">
              {surahDetail.surah.bismillah_pre && (
                <div className="py-7 px-6 text-center bg-gradient-to-r from-amber-50/50 via-white to-emerald-50/50 dark:from-[#141A15] dark:via-[#121C19] dark:to-[#0F1B18]">
                  <p dir="rtl" lang="ar" className="font-quran text-2xl sm:text-3xl text-[#0F5E47] dark:text-emerald-200">
                    بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
                  </p>
                  {lang !== 'ar' && (
                    <p className="mt-1 text-xs text-[#5C6660] dark:text-[#98A69F]">
                      {copy.reader.bismillahMeaning}
                    </p>
                  )}
                </div>
              )}

              {surahDetail.verses.map((verse) => {
                const isPlayingThis =
                  activeTrack &&
                  !activeTrack.isFullSurah &&
                  activeTrack.verseKey === verse.verse_key;
                const isBookmarked = bookmarks.some((b) => b.verseKey === verse.verse_key);
                const verseWords = surahWordsMap[verse.verse_key];
                const showWords = globalWordByWord || !!expandedWords[verse.verse_key];
                const tajweedMarkup = tajweedEnabled ? tajweedMap[verse.verse_key] : undefined;
                const translationText =
                  verse.translations[translationKey] ||
                  verse.translations.sahih_international ||
                  Object.values(verse.translations)[0] ||
                  '';
                const savedNote = notes[verse.verse_key];

                return (
                  <div
                    key={verse.verse_key}
                    ref={(el) => {
                      verseRefs.current[verse.ayah] = el;
                    }}
                    className={`px-5 sm:px-8 py-7 transition-colors ${
                      isPlayingThis
                        ? 'bg-gradient-to-r from-emerald-600/8 via-cyan-600/5 to-transparent'
                        : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                      <span className="font-mono-tabular text-xs font-semibold text-[#0F5E47] dark:text-emerald-300">
                        {verse.verse_key}
                      </span>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => playSpecificAyah(verse)}
                          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-500/8 hover:bg-emerald-500/15 cursor-pointer"
                        >
                          <Play className="h-3.5 w-3.5" />
                          <span>{copy.reader.play}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleAyahWords(verse)}
                          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                            showWords
                              ? 'bg-cyan-600/15 text-cyan-800 dark:text-cyan-300'
                              : 'text-cyan-800/80 dark:text-cyan-300/80 hover:bg-cyan-500/10'
                          }`}
                        >
                          <Layers className="h-3.5 w-3.5" />
                          <span>{copy.reader.words}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onOpenTafsir({
                              surahNumber: surahDetail.surah.number,
                              surahName: surahTitle(surahDetail.surah),
                              ayahNumber: verse.ayah,
                              verseKey: verse.verse_key,
                              arabic: verse.arabic,
                              translation: translationText,
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold text-indigo-800/85 dark:text-indigo-300/90 hover:bg-indigo-500/10 cursor-pointer"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>{copy.reader.tafsir}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onToggleBookmark({
                              verseKey: verse.verse_key,
                              surahNumber: surahDetail.surah.number,
                              surahName: surahTitle(surahDetail.surah),
                              ayah: verse.ayah,
                              arabic: verse.arabic,
                              translation: translationText,
                              savedAt: Date.now(),
                            })
                          }
                          aria-label={isBookmarked ? copy.reader.saved : copy.reader.save}
                          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                            isBookmarked
                              ? 'text-amber-800 dark:text-amber-300 bg-amber-500/15'
                              : 'text-amber-800/80 dark:text-amber-300/80 hover:bg-amber-500/10'
                          }`}
                        >
                          <Bookmark className="h-3.5 w-3.5" />
                          <span>{isBookmarked ? copy.reader.saved : copy.reader.save}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (editingNoteKey === verse.verse_key) {
                              setEditingNoteKey(null);
                            } else {
                              setEditingNoteKey(verse.verse_key);
                              setNoteDraft(savedNote || '');
                            }
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                            savedNote
                              ? 'text-violet-800 dark:text-violet-300 bg-violet-500/15'
                              : 'text-violet-800/80 dark:text-violet-300/80 hover:bg-violet-500/10'
                          }`}
                        >
                          <NotebookPen className="h-3.5 w-3.5" />
                          <span>{copy.reader.note}</span>
                        </button>
                      </div>
                    </div>

                    {showWords ? (
                      <div className="mb-5">
                        {loadingWords[verse.verse_key] && !verseWords ? (
                          <div className="flex items-center justify-end gap-2 py-4 text-xs text-[#5C6660]">
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>{copy.reader.loadingWords}</span>
                          </div>
                        ) : verseWords ? (
                          <div dir="rtl" className="flex flex-wrap gap-2.5">
                            {verseWords.words.map((w) => (
                              <div
                                key={`${verse.verse_key}-${w.position}`}
                                className="rounded-xl border border-cyan-600/20 dark:border-cyan-500/20 bg-gradient-to-b from-cyan-50/45 to-[#FAF9F6] dark:from-cyan-950/20 dark:to-[#0E1714] px-3.5 py-2.5 text-center min-w-[82px]"
                              >
                                <p lang="ar" className="font-quran text-2xl text-[#171B19] dark:text-[#EDF2EF]">
                                  {w.arabic}
                                </p>
                                {lang !== 'ar' && w.transliteration?.text && (
                                  <p dir="ltr" className="text-[11px] font-medium text-[#0E7490] dark:text-cyan-300 mt-1">
                                    {w.transliteration.text}
                                  </p>
                                )}
                                {(lang !== 'ar' || showTranslation) && (
                                  <p dir="ltr" className="text-[11px] text-[#5C6660] dark:text-[#98A69F] mt-0.5 max-w-[130px] leading-snug">
                                    {w.translation}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p dir="rtl" lang="ar" className="font-quran text-3xl sm:text-[34px] text-right text-[#171B19] dark:text-[#EDF2EF]">
                            {tajweedMarkup
                              ? renderTajweedMarkup(
                                  tajweedMarkup,
                                  `reader-${verse.verse_key}`,
                                  highlightTajweed
                                )
                              : verse.arabic}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p
                        dir="rtl"
                        lang="ar"
                        className="font-quran text-3xl sm:text-[34px] text-right text-[#171B19] dark:text-[#EDF2EF] mb-4"
                      >
                        {tajweedMarkup
                          ? renderTajweedMarkup(
                              tajweedMarkup,
                              `reader-${verse.verse_key}`,
                              highlightTajweed
                            )
                          : verse.arabic}
                      </p>
                    )}

                    {showTransliteration && lang !== 'ar' && verse.transliteration && (
                      <p dir="ltr" className="text-sm italic text-[#0E7490] dark:text-cyan-300 mb-2 text-left">
                        {verse.transliteration}
                      </p>
                    )}

                    {showTranslation && (
                      <p
                        dir={translationKey === 'urdu' ? 'rtl' : 'ltr'}
                        className={`text-[15px] leading-relaxed text-[#39423D] dark:text-[#C8D3CD] ${
                          translationKey === 'urdu' ? 'text-right' : 'text-left'
                        }`}
                      >
                        {translationText}
                      </p>
                    )}

                    {savedNote && editingNoteKey !== verse.verse_key && (
                      <div className="mt-4 rounded-lg border border-[#E5E2DA] dark:border-[#24352F] bg-[#FAF9F6] dark:bg-[#0E1714] px-4 py-2.5 text-xs text-[#39423D] dark:text-[#B4C0BA]">
                        <span className="font-medium text-[#171B19] dark:text-[#EDF2EF]">
                          {copy.reader.personalNote}{' '}
                        </span>
                        {savedNote}
                      </div>
                    )}

                    {editingNoteKey === verse.verse_key && (
                      <div className="mt-4 space-y-2.5 rounded-xl border border-[#E5E2DA] dark:border-[#24352F] bg-[#FAF9F6] dark:bg-[#0E1714] p-4">
                        <label className="block text-xs font-medium text-[#171B19] dark:text-[#EDF2EF]">
                          {copy.reader.reflectionNoteFor} {verse.verse_key}
                        </label>
                        <textarea
                          rows={2}
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder={copy.reader.notePlaceholder}
                          className="w-full rounded-lg border border-[#E5E2DA] dark:border-[#24352F] bg-white dark:bg-[#121C19] px-3 py-2 text-sm text-[#171B19] dark:text-[#EDF2EF] focus:outline-none focus:border-emerald-700"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onSaveNote(verse.verse_key, noteDraft.trim());
                              setEditingNoteKey(null);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-md bg-emerald-800 hover:bg-emerald-900 dark:bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>{copy.reader.saveNote}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingNoteKey(null)}
                            className="rounded-md px-3 py-1.5 text-xs font-medium text-[#5C6660] dark:text-[#98A69F] hover:text-[#171B19] cursor-pointer"
                          >
                            {copy.reader.cancel}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
