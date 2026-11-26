import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Play,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { fetchAyahAudio, fetchMushafPage, fetchSurahDetail } from '../services/api';
import {
  ActiveAudioTrack,
  MushafPageData,
  MushafPageWord,
  SurahSummary,
} from '../types/quran';
import {
  renderTajweedMarkup,
  TAJWEED_LEGEND,
  TajweedCategory,
} from '../utils/tajweed';

interface MushafPageViewProps {
  surahs: SurahSummary[];
  pageNumber: number;
  onChangePage: (page: number) => void;
  selectedReciterId: number;
  onPlayTrack: (track: ActiveAudioTrack) => void;
  onOpenTafsir: (payload: {
    surahNumber: number;
    surahName: string;
    ayahNumber: number;
    verseKey: string;
    arabic: string;
    translation: string;
  }) => void;
}

export default function MushafPageView({
  surahs,
  pageNumber,
  onChangePage,
  selectedReciterId,
  onPlayTrack,
  onOpenTafsir,
}: MushafPageViewProps) {
  const { lang, copy, surahTitle, localizeReciterName } = useI18n();
  const [pageData, setPageData] = useState<MushafPageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tajweedEnabled, setTajweedEnabled] = useState(true);
  const [highlightRule, setHighlightRule] = useState<TajweedCategory | null>(null);
  const [selectedWord, setSelectedWord] = useState<MushafPageWord | null>(null);
  const [pageInput, setPageInput] = useState(String(pageNumber));
  const [surahVerseCache, setSurahVerseCache] = useState<
    Record<number, Record<number, { arabic: string; translation: string }>>
  >({});

  useEffect(() => {
    setPageInput(String(pageNumber));
    let cancelled = false;
    setLoading(true);
    setError(null);
    setSelectedWord(null);

    fetchMushafPage(pageNumber)
      .then((res) => {
        if (!cancelled) {
          setPageData(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load Mushaf page.');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [pageNumber]);

  const lines = useMemo(() => {
    if (!pageData) return [];
    const grouped = new Map<number, MushafPageWord[]>();
    for (const word of pageData.words) {
      const list = grouped.get(word.line_number) || [];
      list.push(word);
      grouped.set(word.line_number, list);
    }
    return Array.from(grouped.entries()).sort((a, b) => a[0] - b[0]);
  }, [pageData]);

  const surahsOnPage = useMemo(() => {
    if (!pageData) return [];
    const ids = Array.from(new Set(pageData.words.map((w) => w.surah_number)));
    return ids
      .map((id) => surahs.find((s) => s.number === id))
      .filter((s): s is SurahSummary => Boolean(s));
  }, [pageData, surahs]);

  const activePageSurahNumber = surahsOnPage[0]?.number ?? '';

  useEffect(() => {
    if (!selectedWord || lang !== 'en') return;
    const sNum = selectedWord.surah_number;
    if (surahVerseCache[sNum]) return;
    let cancelled = false;
    fetchSurahDetail(sNum)
      .then((detail) => {
        if (cancelled) return;
        const verseMap: Record<number, { arabic: string; translation: string }> = {};
        for (const v of detail.verses) {
          verseMap[v.ayah] = {
            arabic: v.arabic,
            translation:
              v.translations.sahih_international || Object.values(v.translations)[0] || '',
          };
        }
        setSurahVerseCache((prev) => ({ ...prev, [sNum]: verseMap }));
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, [selectedWord, lang, surahVerseCache]);

  const handlePlaySelectedAyah = async () => {
    if (!selectedWord) return;
    const surahMeta = surahs.find((s) => s.number === selectedWord.surah_number);
    try {
      const audio = await fetchAyahAudio(
        selectedWord.surah_number,
        selectedWord.ayah_number
      );
      const reciter =
        audio.reciters.find((r) => r.id === selectedReciterId) || audio.reciters[0];
      if (!reciter) return;
      onPlayTrack({
        verseKey: selectedWord.verse_key,
        surahNumber: selectedWord.surah_number,
        surahName: surahTitle(surahMeta) || `${copy.reader.surahLabel} ${selectedWord.surah_number}`,
        ayahNumber: selectedWord.ayah_number,
        audioUrl: reciter.audio_url,
        reciterName: localizeReciterName(reciter.name),
      });
    } catch {
      // ignore
    }
  };

  const handleOpenSelectedTafsir = async () => {
    if (!selectedWord) return;
    const surahMeta = surahs.find((s) => s.number === selectedWord.surah_number);
    try {
      const detail = await fetchSurahDetail(selectedWord.surah_number);
      const verse = detail.verses.find((v) => v.ayah === selectedWord.ayah_number);
      onOpenTafsir({
        surahNumber: selectedWord.surah_number,
        surahName: surahTitle(surahMeta) || `${copy.reader.surahLabel} ${selectedWord.surah_number}`,
        ayahNumber: selectedWord.ayah_number,
        verseKey: selectedWord.verse_key,
        arabic: verse?.arabic || '',
        translation: verse?.translations.sahih_international || '',
      });
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-amber-600/30 dark:border-amber-500/20 bg-gradient-to-r from-amber-50/60 via-white to-emerald-50/50 dark:from-[#171912] dark:via-[#121C19] dark:to-[#0F1E1A] p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div>
          <p className="text-xs font-mono-tabular font-semibold text-amber-800 dark:text-amber-300">
            {copy.pageView.headerMetaPrefix} {pageNumber} {copy.pageView.of604}
            {surahsOnPage.length > 0 &&
              ` · ${surahsOnPage.map((s) => surahTitle(s)).join(' / ')}`}
          </p>
          <h2 className="font-display text-xl font-semibold text-[#171B19] dark:text-[#EDF2EF] mt-0.5">
            {copy.pageView.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {surahs.length > 0 && (
            <label className="flex items-center gap-1.5 text-xs text-[#5C6660] dark:text-[#98A69F]">
              <span className="font-medium hidden sm:inline">{copy.pageView.selectSurah}</span>
              <select
                value={activePageSurahNumber}
                onChange={(e) => {
                  const chosen = surahs.find((s) => s.number === Number(e.target.value));
                  if (chosen?.pages?.[0]) {
                    onChangePage(chosen.pages[0]);
                  }
                }}
                aria-label={copy.pageView.selectSurah}
                className="rounded-lg border border-[#E5E2DA] dark:border-[#24352F] bg-white dark:bg-[#0E1714] px-2.5 py-1.5 text-xs font-medium text-[#171B19] dark:text-[#EDF2EF] max-w-[180px]"
              >
                {surahs.map((s) => (
                  <option key={s.number} value={s.number}>
                    {s.number}. {surahTitle(s)}
                  </option>
                ))}
              </select>
            </label>
          )}

          <button
            type="button"
            onClick={() => {
              setTajweedEnabled((t) => !t);
              setHighlightRule(null);
            }}
            className={`tactile-btn rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              tajweedEnabled
                ? 'border-[#0F5E47] bg-gradient-to-r from-[#0F5E47] to-[#0E7490] text-white shadow-xs'
                : 'border-[#E5E2DA] dark:border-[#24352F] bg-white dark:bg-[#101A16] text-[#5C6660] dark:text-[#98A69F]'
            }`}
          >
            {tajweedEnabled ? copy.pageView.tajweedOn : copy.pageView.tajweedOff}
          </button>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = Math.max(1, Math.min(604, Number(pageInput) || 1));
              onChangePage(parsed);
            }}
            className="flex items-center gap-1.5"
          >
            <input
              type="number"
              min={1}
              max={604}
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              aria-label={copy.pageView.pageFoot}
              className="w-16 rounded-lg border border-[#E5E2DA] dark:border-[#24352F] bg-white dark:bg-[#0E1714] px-2.5 py-1.5 text-xs font-mono-tabular text-center text-[#171B19] dark:text-[#EDF2EF]"
            />
            <button
              type="submit"
              className="tactile-btn rounded-lg border border-amber-600/35 bg-amber-50 dark:bg-amber-950/35 px-2.5 py-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200 hover:border-amber-600 cursor-pointer"
            >
              {copy.pageView.go}
            </button>
          </form>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={pageNumber >= 604}
              onClick={() => onChangePage(pageNumber + 1)}
              className="tactile-btn inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-[#24352F] bg-white dark:bg-[#101A16] px-2.5 py-1.5 text-xs font-medium disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>{copy.pageView.next}</span>
            </button>
            <button
              type="button"
              disabled={pageNumber <= 1}
              onClick={() => onChangePage(pageNumber - 1)}
              className="tactile-btn inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-[#24352F] bg-white dark:bg-[#101A16] px-2.5 py-1.5 text-xs font-medium disabled:opacity-35 cursor-pointer"
            >
              <span>{copy.pageView.prev}</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {tajweedEnabled && (
        <div className="flex flex-wrap items-center gap-2 px-1 text-xs">
          <span className="font-semibold text-[#171B19] dark:text-[#EDF2EF] me-1">
            {copy.pageView.highlightRule}
          </span>
          {TAJWEED_LEGEND.map((item) => {
            const active = highlightRule === item.category;
            return (
              <button
                key={item.category}
                type="button"
                onClick={() =>
                  setHighlightRule((prev) => (prev === item.category ? null : item.category))
                }
                className={`tactile-btn inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer max-w-full ${
                  active
                    ? item.activeBtnClass
                    : 'border-[#DFDBD0] dark:border-[#24352F] bg-white dark:bg-[#101A16] text-[#171B19] dark:text-[#EDF2EF] hover:border-emerald-600/50'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 shrink-0 rounded-full ${active ? 'bg-white' : item.swatchClass}`}
                />
                <span>{copy.tajweedStudio.legendNames[item.category]}</span>
              </button>
            );
          })}
        </div>
      )}

      {selectedWord && (() => {
        const selectedSurahMeta = surahs.find((s) => s.number === selectedWord.surah_number);
        const cachedVerse =
          surahVerseCache[selectedWord.surah_number]?.[selectedWord.ayah_number];
        return (
          <div className="rounded-xl border border-cyan-600/35 bg-gradient-to-r from-emerald-50/75 via-white to-cyan-50/70 dark:from-emerald-950/30 dark:via-[#121C19] dark:to-cyan-950/30 px-5 py-3.5 space-y-2.5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-[#5C6660] dark:text-[#98A69F] flex flex-wrap items-center gap-2">
                <span>{copy.pageView.selectedVerse}</span>
                {selectedSurahMeta && (
                  <strong className="font-semibold text-[#171B19] dark:text-[#EDF2EF]">
                    {surahTitle(selectedSurahMeta)}
                  </strong>
                )}
                <strong className="font-mono-tabular text-[#0F5E47] dark:text-emerald-300">
                  ({selectedWord.verse_key})
                </strong>
                <span>·</span>
                <span dir="rtl" lang="ar" className="font-quran text-lg text-[#171B19] dark:text-[#EDF2EF]">
                  {tajweedEnabled
                    ? renderTajweedMarkup(
                        selectedWord.text_uthmani_tajweed || selectedWord.text_uthmani,
                        `sel-${selectedWord.verse_key}`,
                        highlightRule
                      )
                    : selectedWord.text_uthmani}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePlaySelectedAyah}
                  className="tactile-btn inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#0F5E47] to-[#0E7490] hover:opacity-95 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>{copy.pageView.listenAyah}</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenSelectedTafsir}
                  className="tactile-btn inline-flex items-center gap-1.5 rounded-lg border border-indigo-600/30 bg-indigo-50/80 dark:bg-indigo-950/30 px-3 py-1.5 text-xs font-semibold text-indigo-900 dark:text-indigo-200 cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>{copy.pageView.readTafsir}</span>
                </button>
              </div>
            </div>
            {lang === 'en' && cachedVerse?.translation && (
              <p dir="ltr" className="text-xs leading-relaxed text-[#39423D] dark:text-[#C8D3CD] border-t border-cyan-600/15 pt-2 text-left">
                <span className="font-semibold text-[#0F5E47] dark:text-emerald-300 me-1.5">
                  {copy.pageView.verseTranslationLabel}
                </span>
                {cachedVerse.translation}
              </p>
            )}
          </div>
        );
      })()}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-sm text-[#5C6660] gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-emerald-700" />
          <span>
            {copy.pageView.renderingPage} {pageNumber}...
          </span>
        </div>
      ) : error || !pageData ? (
        <div className="rounded-2xl border border-[#E5E2DA] dark:border-[#1E2B26] bg-white dark:bg-[#121C19] p-8 text-center text-sm text-amber-800 dark:text-amber-300">
          {error || copy.pageView.unavailable}
        </div>
      ) : (
        <div className="mx-auto max-w-3xl rounded-2xl border-2 border-amber-500/55 dark:border-amber-500/30 bg-gradient-to-b from-[#FCF9F0] via-[#FCFBF7] to-[#F7F4EA] dark:from-[#121D1A] dark:via-[#111A17] dark:to-[#0E1818] p-6 sm:p-10 shadow-sm">
          <div className="border border-emerald-700/25 dark:border-[#243931] rounded-xl px-4 sm:px-8 py-6 sm:py-8 space-y-2 bg-white/60 dark:bg-black/15">
            {lines.map(([lineNum, words]) => {
              const startingWord = words.find(
                (w) => w.ayah_number === 1 && w.position === 1
              );
              const startingSurahMeta = startingWord
                ? surahs.find((s) => s.number === startingWord.surah_number)
                : undefined;

              return (
                <div key={`line-wrap-${lineNum}`} className="space-y-2">
                  {startingSurahMeta && (
                    <div className="my-2 rounded-xl border border-amber-500/40 bg-gradient-to-r from-emerald-50/85 via-amber-50/75 to-emerald-50/85 dark:from-emerald-950/40 dark:via-amber-950/30 dark:to-emerald-950/40 px-4 py-2 text-center">
                      <p className="font-display text-sm sm:text-base font-semibold text-[#0F5E47] dark:text-emerald-300">
                        {copy.reader.surahLabel} {startingSurahMeta.number}:{' '}
                        {surahTitle(startingSurahMeta)}
                        {lang === 'en' && startingSurahMeta.name_translation
                          ? ` — ${startingSurahMeta.name_translation}`
                          : ''}
                      </p>
                    </div>
                  )}
                  <div
                    dir="rtl"
                    className="flex flex-wrap items-center justify-center gap-x-2 border-b border-amber-600/15 dark:border-[#1B2722] pb-2 last:border-b-0"
                  >
                    {words.map((word, idx) => {
                      const isEndMarker = word.char_type_name === 'end';
                      const isSelected = selectedWord?.verse_key === word.verse_key;

                      return (
                        <button
                          key={`${word.verse_key}-${word.position}-${idx}`}
                          type="button"
                          onClick={() => setSelectedWord(word)}
                          lang="ar"
                          className={`font-quran text-2xl sm:text-[32px] leading-[1.9] transition-colors cursor-pointer rounded px-0.5 ${
                            isEndMarker
                              ? 'text-amber-700 dark:text-amber-400 text-xl sm:text-2xl mx-1'
                              : isSelected
                              ? 'bg-emerald-700/12 dark:bg-emerald-500/18'
                              : 'hover:bg-cyan-700/8 dark:hover:bg-cyan-500/10'
                          }`}
                        >
                          {tajweedEnabled && !isEndMarker
                            ? renderTajweedMarkup(
                                word.text_uthmani_tajweed || word.text_uthmani,
                                `${pageNumber}-${lineNum}-${idx}`,
                                highlightRule
                              )
                            : word.text_uthmani}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between text-xs font-mono-tabular text-[#5C6660] dark:text-[#98A69F]">
            <span className="text-amber-800 dark:text-amber-300 font-semibold">
              {copy.pageView.pageFoot} {pageNumber}
            </span>
            <span>{copy.pageView.tapHint}</span>
          </div>
        </div>
      )}
    </div>
  );
}
