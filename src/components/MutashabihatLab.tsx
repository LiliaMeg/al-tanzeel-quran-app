import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Play,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import {
  fetchAyahAudio,
  fetchMutashabihatBySurah,
  fetchRandomMutashabihat,
} from '../services/api';
import {
  ActiveAudioTrack,
  MutashabihatEntry,
  MutashabihatSurahResponse,
  SurahSummary,
} from '../types/quran';
import { KhatamLattice } from './GeometricArt';

interface MutashabihatLabProps {
  surahs: SurahSummary[];
  selectedReciterId: number;
  onPlayTrack: (track: ActiveAudioTrack) => void;
  onOpenSurah: (surahNumber: number, ayahNumber?: number) => void;
}

function normalizeArabicToken(word: string): string {
  return word
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .trim();
}

function DiffArabicVerse({
  text,
  otherText,
}: {
  text: string;
  otherText: string;
}) {
  const tokens = text.trim().split(/\s+/);
  const otherSet = new Set(
    otherText
      .trim()
      .split(/\s+/)
      .map(normalizeArabicToken)
      .filter(Boolean)
  );

  return (
    <p
      dir="rtl"
      lang="ar"
      className="font-quran text-2xl sm:text-[26px] text-right leading-[2.35] break-words w-full"
    >
      {tokens.map((tok, i) => {
        const norm = normalizeArabicToken(tok);
        const isUnique = norm.length > 0 && !otherSet.has(norm);
        return (
          <span key={`${tok}-${i}`}>
            <span
              className={
                isUnique
                  ? 'inline rounded px-1.5 py-0.5 box-decoration-clone bg-amber-500/18 text-amber-950 dark:bg-amber-400/20 dark:text-amber-200 underline decoration-amber-600/60 underline-offset-4'
                  : 'text-[#171B19] dark:text-[#EDF2EF]'
              }
            >
              {tok}
            </span>
            {i < tokens.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </p>
  );
}

export default function MutashabihatLab({
  surahs,
  selectedReciterId,
  onPlayTrack,
  onOpenSurah,
}: MutashabihatLabProps) {
  const { lang, isRtl, copy, surahTitle, localizeReciterName } = useI18n();
  const [subMode, setSubMode] = useState<'explore' | 'quiz'>('explore');
  const [selectedSurah, setSelectedSurah] = useState(2);
  const [page, setPage] = useState(1);
  const [surahMut, setSurahMut] = useState<MutashabihatSurahResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [randomSpot, setRandomSpot] = useState<MutashabihatEntry | null>(null);
  const [quizEntry, setQuizEntry] = useState<MutashabihatEntry | null>(null);
  const [quizOptions, setQuizOptions] = useState<
    { key: string; arLabel: string; enLabel: string; isCorrect: boolean }[]
  >([]);
  const [quizChoice, setQuizChoice] = useState<string | null>(null);
  const [quizStats, setQuizStats] = useState({ answered: 0, correct: 0 });

  const loadSurahMutashabihat = (sNum: number, p: number) => {
    setLoading(true);
    setError(null);
    fetchMutashabihatBySurah(sNum, p, 12)
      .then((res) => {
        setSurahMut(res);
        setLoading(false);
      })
      .catch((err) => {
        setError(
          err instanceof Error
            ? err.message
            : copy.mutashabihat.noEntries
        );
        setSurahMut(null);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadSurahMutashabihat(selectedSurah, page);
  }, [selectedSurah, page]);

  const loadQuizRound = async () => {
    setQuizChoice(null);
    try {
      const entry = await fetchRandomMutashabihat();
      const correctSurahEn = entry.surah_name_english;
      const correctSurahAr = entry.surah_name_arabic || entry.surah_name_english;
      const distractors = surahs
        .filter((s) => s.name_english !== correctSurahEn)
        .sort(() => 0.5 - Math.random())
        .slice(0, 3)
        .map((s) => ({
          key: `s-${s.number}`,
          arLabel: `${s.name_arabic} (${s.number}:${entry.ayah})`,
          enLabel: `${s.name_english} (${s.number}:${entry.ayah})`,
          isCorrect: false,
        }));

      const options = [
        {
          key: entry.verse_key,
          arLabel: `${correctSurahAr} (${entry.verse_key})`,
          enLabel: `${correctSurahEn} (${entry.verse_key})`,
          isCorrect: true,
        },
        ...distractors,
      ].sort(() => 0.5 - Math.random());

      setQuizEntry(entry);
      setQuizOptions(options);
    } catch {
      // ignore transient error
    }
  };

  useEffect(() => {
    if (subMode === 'quiz' && !quizEntry) {
      loadQuizRound();
    }
  }, [subMode, quizEntry]);

  const playVerseAudio = async (surahNum: number, ayahNum: number, surahName: string) => {
    try {
      const audio = await fetchAyahAudio(surahNum, ayahNum);
      const reciter =
        audio.reciters.find((r) => r.id === selectedReciterId) || audio.reciters[0];
      if (!reciter) return;
      onPlayTrack({
        verseKey: `${surahNum}:${ayahNum}`,
        surahNumber: surahNum,
        surahName,
        ayahNumber: ayahNum,
        audioUrl: reciter.audio_url,
        reciterName: localizeReciterName(reciter.name),
      });
    } catch {
      // ignore
    }
  };

  const pullRandomComparison = async () => {
    try {
      const entry = await fetchRandomMutashabihat();
      setRandomSpot(entry);
    } catch {
      // ignore
    }
  };

  const spotSurahName = randomSpot
    ? lang === 'ar'
      ? randomSpot.surah_name_arabic || randomSpot.surah_name_english
      : randomSpot.surah_name_english
    : '';

  const confusedSimilar = quizEntry?.similar_verses[0];
  const confusedSurahName = confusedSimilar
    ? lang === 'ar'
      ? confusedSimilar.surah_name_arabic || confusedSimilar.surah_name_english
      : confusedSimilar.surah_name_english
    : '';

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-8">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch rounded-2xl border border-amber-600/25 dark:border-amber-500/25 bg-gradient-to-br from-[#FFF9EE] via-white to-[#EEF4FB] dark:from-[#1C1810] dark:via-[#121C19] dark:to-[#101A24] overflow-hidden shadow-xs">
        <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <p className="text-xs font-mono-tabular font-semibold text-amber-700 dark:text-amber-300">
              {copy.mutashabihat.stats}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#171B19] dark:text-[#EDF2EF]">
              {copy.mutashabihat.title}
            </h1>
            <p className="text-sm sm:text-base text-[#5C6660] dark:text-[#B4C0BA] max-w-2xl leading-relaxed">
              {copy.mutashabihat.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-xl bg-[#EAE8DF] dark:bg-[#182420] p-1">
              <button
                type="button"
                onClick={() => setSubMode('explore')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                  subMode === 'explore'
                    ? 'bg-gradient-to-r from-[#0F5E47] to-[#0E7490] text-white shadow-sm'
                    : 'text-[#5C6660] dark:text-[#98A69F] hover:text-[#171B19] dark:hover:text-white'
                }`}
              >
                {copy.mutashabihat.exploreMode}
              </button>
              <button
                type="button"
                onClick={() => setSubMode('quiz')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                  subMode === 'quiz'
                    ? 'bg-gradient-to-r from-[#B45309] to-[#4338CA] text-white shadow-sm'
                    : 'text-[#5C6660] dark:text-[#98A69F] hover:text-[#171B19] dark:hover:text-white'
                }`}
              >
                {copy.mutashabihat.quizMode}
              </button>
            </div>

            {subMode === 'explore' && (
              <button
                type="button"
                onClick={pullRandomComparison}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-600/35 bg-amber-50 dark:bg-amber-950/30 px-3.5 py-2 text-xs font-semibold text-amber-800 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/40 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{copy.mutashabihat.randomPair}</span>
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 min-h-[200px] bg-gradient-to-br from-[#0B3A2C] via-[#0F4D3F] to-[#124A5C]">
          <KhatamLattice />
        </div>
      </section>

      {subMode === 'quiz' ? (
        <section className="rounded-2xl border border-indigo-600/25 dark:border-indigo-500/25 bg-gradient-to-br from-[#F4F3FF] via-white to-[#F2FAF6] dark:from-[#161527] dark:via-[#121C19] dark:to-[#10201A] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DA] dark:border-[#1E2B26] pb-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#171B19] dark:text-[#EDF2EF]">
                {copy.mutashabihat.identifySurah}
              </h2>
              <p className="text-xs text-[#5C6660] dark:text-[#98A69F] mt-0.5">
                {copy.mutashabihat.sessionScore}:{' '}
                <span className="font-mono-tabular font-semibold text-indigo-700 dark:text-indigo-300">
                  {quizStats.correct}/{quizStats.answered}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={loadQuizRound}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#4338CA] to-[#0E7490] px-4 py-2 text-xs font-semibold text-white shadow-sm cursor-pointer hover:opacity-95"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{copy.mutashabihat.nextQuestion}</span>
            </button>
          </div>

          {!quizEntry ? (
            <div className="py-10 text-center text-sm text-[#5C6660]">
              {copy.mutashabihat.loadingQuiz}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="rounded-xl border border-indigo-600/25 dark:border-indigo-500/25 bg-white dark:bg-[#0E1714] p-6 space-y-3 overflow-hidden">
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-quran text-2xl sm:text-3xl text-right leading-[2.25] break-words text-[#171B19] dark:text-[#EDF2EF]"
                >
                  {quizEntry.arabic}
                </p>
                {lang !== 'ar' && (
                  <p dir="ltr" className="text-sm text-[#5C6660] dark:text-[#B4C0BA] text-left break-words">
                    {quizEntry.translation}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {quizOptions.map((opt) => {
                  const chosen = quizChoice === opt.key;
                  const showResult = quizChoice !== null;
                  let style =
                    'border-[#DCE5E0] dark:border-[#24352F] bg-white dark:bg-[#182420] text-[#171B19] dark:text-[#EDF2EF] hover:border-indigo-600/45';
                  if (showResult && opt.isCorrect) {
                    style =
                      'border-emerald-700 bg-emerald-500/15 text-emerald-900 dark:text-emerald-200';
                  } else if (showResult && chosen && !opt.isCorrect) {
                    style =
                      'border-rose-700 bg-rose-500/15 text-rose-900 dark:text-rose-200';
                  }

                  return (
                    <button
                      key={opt.key}
                      type="button"
                      disabled={quizChoice !== null}
                      onClick={() => {
                        setQuizChoice(opt.key);
                        setQuizStats((prev) => ({
                          answered: prev.answered + 1,
                          correct: prev.correct + (opt.isCorrect ? 1 : 0),
                        }));
                      }}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-sm font-semibold text-start transition-colors cursor-pointer disabled:cursor-default ${style}`}
                    >
                      <span>{lang === 'ar' ? opt.arLabel : opt.enLabel}</span>
                      {showResult && opt.isCorrect && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                      )}
                      {showResult && chosen && !opt.isCorrect && (
                        <XCircle className="h-4 w-4 text-rose-700 dark:text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {quizChoice !== null && confusedSimilar && (
                <div className="rounded-xl border border-amber-600/30 bg-amber-50/60 dark:bg-amber-950/20 p-5 space-y-2.5 overflow-hidden">
                  <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                    {copy.mutashabihat.oftenConfusedWith} {confusedSurahName} ({confusedSimilar.verse_key}):
                  </p>
                  <DiffArabicVerse
                    text={confusedSimilar.arabic}
                    otherText={quizEntry.arabic}
                  />
                </div>
              )}
            </div>
          )}
        </section>
      ) : (
        <section className="space-y-6">
          {randomSpot && (
            <div className="rounded-2xl border border-amber-600/40 bg-gradient-to-br from-[#FFF9ED] via-white to-[#FFF5F5] dark:from-[#1D180F] dark:via-[#121C19] dark:to-[#1B1316] p-6 space-y-4">
              <div className="flex items-center justify-between gap-4 border-b border-amber-600/20 pb-3">
                <p className="text-xs font-mono-tabular text-amber-800 dark:text-amber-300 font-semibold">
                  {copy.mutashabihat.spotlightPair} · {spotSurahName} {randomSpot.verse_key}
                </p>
                <button
                  type="button"
                  onClick={() => setRandomSpot(null)}
                  className="text-xs font-medium text-rose-700 dark:text-rose-300 hover:underline cursor-pointer"
                >
                  {copy.mutashabihat.dismiss}
                </button>
              </div>
              <MutashabihatPairCard
                entry={randomSpot}
                onPlay={playVerseAudio}
                onOpenSurah={onOpenSurah}
              />
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#DCE5E0] dark:border-[#1E2B26] bg-gradient-to-r from-[#F4FAF7] via-white to-[#FFFBF2] dark:from-[#12201B] dark:via-[#121C19] dark:to-[#191610] px-5 py-4">
            <label className="flex items-center gap-3 text-xs font-semibold text-[#4A5650] dark:text-[#98A69F]">
              <span>{copy.mutashabihat.inspectSurah}</span>
              <select
                value={selectedSurah}
                onChange={(e) => {
                  setSelectedSurah(Number(e.target.value));
                  setPage(1);
                }}
                className="rounded-lg border border-emerald-600/30 dark:border-[#24352F] bg-white dark:bg-[#0E1714] px-3 py-1.5 text-sm text-[#171B19] dark:text-[#EDF2EF]"
              >
                {surahs.map((s) => (
                  <option key={s.number} value={s.number}>
                    {s.number}. {surahTitle(s)}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-center gap-4 text-xs font-medium text-amber-800 dark:text-amber-300">
              <span>
                <span className="inline-block w-2.5 h-2.5 rounded-xs bg-amber-500 me-1.5 align-middle" />
                {copy.mutashabihat.divergingWordsNote}
              </span>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16 text-sm text-[#5C6660] gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-emerald-700" />
              <span>{copy.mutashabihat.loadingPairs}</span>
            </div>
          ) : error || !surahMut ? (
            <div className="rounded-2xl border border-[#E5E2DA] dark:border-[#1E2B26] bg-white dark:bg-[#121C19] p-8 text-center text-sm text-[#5C6660] dark:text-[#98A69F]">
              {error || copy.mutashabihat.noEntries}
            </div>
          ) : (
            <div className="space-y-4">
              {surahMut.verses.map((entry) => (
                <div
                  key={entry.verse_key}
                  className="rounded-2xl border border-[#DCE5E0] dark:border-[#1E2B26] bg-white dark:bg-[#121C19] p-6"
                >
                  <MutashabihatPairCard
                    entry={entry}
                    onPlay={playVerseAudio}
                    onOpenSurah={onOpenSurah}
                  />
                </div>
              ))}

              {surahMut.total_pages > 1 && (
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="rounded-lg border border-[#E5E2DA] dark:border-[#24352F] px-4 py-2 text-xs font-medium disabled:opacity-40 cursor-pointer"
                  >
                    {copy.mutashabihat.prevPage}
                  </button>
                  <span className="font-mono-tabular text-xs text-[#5C6660]">
                    {copy.mutashabihat.pageLabel} {surahMut.page} {copy.mutashabihat.ofLabel}{' '}
                    {surahMut.total_pages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= surahMut.total_pages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-lg border border-[#E5E2DA] dark:border-[#24352F] px-4 py-2 text-xs font-medium disabled:opacity-40 cursor-pointer"
                  >
                    {copy.mutashabihat.nextPage}
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function MutashabihatPairCard({
  entry,
  onPlay,
  onOpenSurah,
}: {
  entry: MutashabihatEntry;
  onPlay: (surahNum: number, ayahNum: number, surahName: string) => void;
  onOpenSurah: (surahNumber: number, ayahNumber?: number) => void;
}) {
  const { lang, isRtl, copy } = useI18n();
  const firstSimilar = entry.similar_verses[0];
  const primarySurahName =
    lang === 'ar'
      ? entry.surah_name_arabic || entry.surah_name_english
      : entry.surah_name_english;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
      <div className="min-w-0 rounded-xl border border-emerald-600/20 dark:border-emerald-500/20 bg-emerald-50/30 dark:bg-emerald-950/15 p-4 sm:p-5 space-y-3 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-md border border-emerald-600/30 bg-emerald-50 dark:bg-emerald-950/30 px-2.5 py-1 font-mono-tabular text-xs font-semibold text-emerald-800 dark:text-emerald-300 max-w-full break-words">
            {copy.mutashabihat.primaryBadge} · {primarySurahName} {entry.verse_key}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onPlay(entry.surah, entry.ayah, primarySurahName)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300 hover:underline cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{copy.mutashabihat.play}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenSurah(entry.surah, entry.ayah)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 dark:text-cyan-300 hover:underline cursor-pointer"
            >
              <span>{copy.mutashabihat.open}</span>
              <ArrowRight className={`h-3 w-3 ${isRtl ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {firstSimilar ? (
          <DiffArabicVerse text={entry.arabic} otherText={firstSimilar.arabic} />
        ) : (
          <p
            dir="rtl"
            lang="ar"
            className="font-quran text-2xl sm:text-[26px] text-right leading-[2.35] break-words w-full"
          >
            {entry.arabic}
          </p>
        )}

        {lang !== 'ar' && (
          <p dir="ltr" className="text-sm text-[#4E5A53] dark:text-[#B4C0BA] leading-relaxed text-left break-words">
            {entry.translation}
          </p>
        )}
      </div>

      <div className="min-w-0 space-y-4">
        {entry.similar_verses.map((sim) => {
          const simName =
            lang === 'ar'
              ? sim.surah_name_arabic || sim.surah_name_english
              : sim.surah_name_english;
          return (
            <div
              key={sim.verse_key}
              className="min-w-0 rounded-xl border border-indigo-600/20 dark:border-indigo-500/20 bg-indigo-50/25 dark:bg-indigo-950/15 p-4 sm:p-5 space-y-3 overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-md border border-indigo-600/30 bg-indigo-50 dark:bg-indigo-950/30 px-2.5 py-1 font-mono-tabular text-xs font-semibold text-indigo-800 dark:text-indigo-300 max-w-full break-words">
                  {copy.mutashabihat.resemblesBadge} · {simName} {sim.verse_key}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onPlay(sim.surah, sim.ayah, simName)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300 hover:underline cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>{copy.mutashabihat.play}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSurah(sim.surah, sim.ayah)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:underline cursor-pointer"
                  >
                    <span>{copy.mutashabihat.open}</span>
                    <ArrowRight className={`h-3 w-3 ${isRtl ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              </div>

              <DiffArabicVerse text={sim.arabic} otherText={entry.arabic} />
              {lang !== 'ar' && (
                <p dir="ltr" className="text-sm text-[#4E5A53] dark:text-[#B4C0BA] leading-relaxed text-left break-words">
                  {sim.translation}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
