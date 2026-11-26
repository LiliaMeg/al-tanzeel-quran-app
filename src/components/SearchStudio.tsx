import { FormEvent, useState } from 'react';
import { ArrowRight, BookOpen, Loader2, Play, Search } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { fetchAyahAudio, searchQuran } from '../services/api';
import { ActiveAudioTrack, SearchVerseHit, SurahSummary } from '../types/quran';

interface SearchStudioProps {
  surahs: SurahSummary[];
  selectedReciterId: number;
  onPlayTrack: (track: ActiveAudioTrack) => void;
  onOpenSurah: (surahNumber: number, ayahNumber?: number) => void;
  onOpenTafsir: (payload: {
    surahNumber: number;
    surahName: string;
    ayahNumber: number;
    verseKey: string;
    arabic: string;
    translation: string;
  }) => void;
}

export default function SearchStudio({
  surahs,
  selectedReciterId,
  onPlayTrack,
  onOpenSurah,
  onOpenTafsir,
}: SearchStudioProps) {
  const {
    lang,
    isRtl,
    copy,
    surahTitle,
    localizeMatchedIn,
    localizeReciterName,
  } = useI18n();
  const [query, setQuery] = useState(lang === 'ar' ? 'الرحمة' : 'mercy');
  const [results, setResults] = useState<SearchVerseHit[]>([]);
  const [searchedQuery, setSearchedQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const arrowDirClass = isRtl ? 'rotate-180' : '';

  const runSearch = async (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setLoading(true);
    setError(null);
    setSearchedQuery(clean);
    try {
      const data = await searchQuran(clean, 30);
      setResults(data.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  const resolveHitSurahName = (hit: SearchVerseHit) => {
    const matched = surahs.find((s) => s.number === hit.surah_number);
    return matched ? surahTitle(matched) : hit.surah_name;
  };

  const handlePlayHit = async (hit: SearchVerseHit) => {
    try {
      const audio = await fetchAyahAudio(hit.surah_number, hit.ayah);
      const reciter =
        audio.reciters.find((r) => r.id === selectedReciterId) || audio.reciters[0];
      if (!reciter) return;
      onPlayTrack({
        verseKey: hit.verse_key,
        surahNumber: hit.surah_number,
        surahName: resolveHitSurahName(hit),
        ayahNumber: hit.ayah,
        audioUrl: reciter.audio_url,
        reciterName: localizeReciterName(reciter.name),
      });
    } catch {
      // ignore
    }
  };

  const topicTints = [
    'border-emerald-600/30 bg-emerald-50/70 text-emerald-900 dark:border-emerald-500/25 dark:bg-emerald-950/30 dark:text-emerald-200',
    'border-cyan-600/30 bg-cyan-50/70 text-cyan-900 dark:border-cyan-500/25 dark:bg-cyan-950/30 dark:text-cyan-200',
    'border-amber-600/30 bg-amber-50/70 text-amber-900 dark:border-amber-500/25 dark:bg-amber-950/25 dark:text-amber-200',
    'border-indigo-600/30 bg-indigo-50/70 text-indigo-900 dark:border-indigo-500/25 dark:bg-indigo-950/30 dark:text-indigo-200',
    'border-rose-600/30 bg-rose-50/70 text-rose-900 dark:border-rose-500/25 dark:bg-rose-950/25 dark:text-rose-200',
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-6">
      <div className="rounded-2xl border border-cyan-600/25 dark:border-cyan-500/20 bg-gradient-to-br from-white via-[#FBF9F4] to-cyan-50/55 dark:from-[#121C19] dark:via-[#101B1D] dark:to-[#0F1F22] p-6 sm:p-8 space-y-5 shadow-xs">
        <div>
          <p className="text-xs font-mono-tabular font-semibold text-[#0E7490] dark:text-cyan-300">
            {copy.searchStudio.kicker}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#171B19] dark:text-[#EDF2EF] mt-1">
            {copy.searchStudio.title}
          </h1>
          <p className="text-sm text-[#5C6660] dark:text-[#98A69F] mt-1">
            {copy.searchStudio.subtitle}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#0E7490]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.searchStudio.placeholder}
              aria-label={copy.searchStudio.title}
              className="w-full rounded-lg border border-[#E5E2DA] dark:border-[#24352F] bg-white dark:bg-[#0E1714] ps-10 pe-4 py-2.5 text-sm text-[#171B19] dark:text-[#EDF2EF] focus:outline-none focus:border-cyan-600"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="tactile-btn rounded-lg bg-gradient-to-r from-[#0F5E47] to-[#0E7490] hover:opacity-95 px-6 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 shadow-xs"
          >
            {loading ? copy.searchStudio.searching : copy.searchStudio.searchBtn}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#5C6660] dark:text-[#98A69F]">
            {copy.searchStudio.topicsLabel}
          </span>
          {copy.searchStudio.suggestedTopics.map((topic, idx) => (
            <button
              key={`${topic.label}-${idx}`}
              type="button"
              onClick={() => {
                setQuery(topic.query);
                runSearch(topic.query);
              }}
              className={`tactile-btn rounded-lg border px-2.5 py-1 text-xs font-semibold hover:opacity-90 cursor-pointer ${
                topicTints[idx % topicTints.length]
              }`}
            >
              {topic.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-14 text-sm text-[#5C6660] gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-cyan-600" />
          <span>{copy.searchStudio.searchingCount}</span>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-amber-500/40 bg-amber-50/60 dark:bg-amber-950/30 p-5 text-sm text-amber-900 dark:text-amber-200">
          {error}
        </div>
      ) : searchedQuery ? (
        <div className="rounded-2xl border border-[#E5E2DA] dark:border-[#1E2B26] bg-white dark:bg-[#121C19] divide-y divide-[#E5E2DA] dark:divide-[#1E2B26] shadow-xs">
          <div className="px-6 py-4 flex items-center justify-between text-xs text-[#5C6660] dark:text-[#98A69F] bg-gradient-to-r from-cyan-500/8 to-transparent">
            <span>
              {copy.searchStudio.showingResults}{' '}
              <strong className="font-mono-tabular text-[#0E7490] dark:text-cyan-300">
                {results.length}
              </strong>{' '}
              {copy.searchStudio.resultsFor} &ldquo;{searchedQuery}&rdquo;
            </span>
          </div>

          {results.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#5C6660] dark:text-[#98A69F]">
              {copy.searchStudio.noMatches} &ldquo;{searchedQuery}&rdquo;
            </div>
          ) : (
            results.map((hit) => {
              const displaySurah = resolveHitSurahName(hit);
              return (
                <div key={hit.verse_key} className="p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs font-mono-tabular text-[#5C6660] dark:text-[#98A69F]">
                      <span className="text-[#0F5E47] dark:text-emerald-300 font-semibold">
                        {displaySurah} {hit.verse_key}
                      </span>
                      <span className="mx-1.5">·</span>
                      <span>
                        {copy.searchStudio.matchedIn} {localizeMatchedIn(hit.matched_in)}
                      </span>
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handlePlayHit(hit)}
                        className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
                      >
                        <Play className="h-3.5 w-3.5" />
                        <span>{copy.searchStudio.play}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenTafsir({
                            surahNumber: hit.surah_number,
                            surahName: displaySurah,
                            ayahNumber: hit.ayah,
                            verseKey: hit.verse_key,
                            arabic: hit.arabic,
                            translation: hit.translation,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-md bg-indigo-500/10 px-2.5 py-1 text-xs font-semibold text-indigo-800 dark:text-indigo-300 hover:bg-indigo-500/20 cursor-pointer"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>{copy.searchStudio.tafsir}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenSurah(hit.surah_number, hit.ayah)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E7490] dark:text-cyan-300 hover:underline cursor-pointer"
                      >
                        <span>{copy.searchStudio.openReader}</span>
                        <ArrowRight className={`h-3 w-3 ${arrowDirClass}`} />
                      </button>
                    </div>
                  </div>

                  <p dir="rtl" lang="ar" className="font-quran text-2xl sm:text-3xl text-right text-[#171B19] dark:text-[#EDF2EF]">
                    {hit.arabic}
                  </p>

                  {lang !== 'ar' && (
                    <p dir="ltr" className="text-sm leading-relaxed text-[#39423D] dark:text-[#C8D3CD] text-left">
                      {hit.translation}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      ) : null}
    </div>
  );
}
