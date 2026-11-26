import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  Loader2,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import {
  fetchAyahAudio,
  fetchAyahWords,
  fetchSurahDetail,
  fetchSurahTajweedMap,
} from '../services/api';
import {
  ActiveAudioTrack,
  HifzStatus,
  SurahDetail,
  SurahSummary,
  Verse,
  WordToken,
} from '../types/quran';
import {
  TAJWEED_LEGEND,
  TajweedCategory,
  renderTajweedMarkup,
} from '../utils/tajweed';

type RecallMode = 'first_word' | 'cloze' | 'blind' | 'scramble';

interface HifzLabProps {
  surahs: SurahSummary[];
  initialSurahNumber: number;
  selectedReciterId: number;
  hifzMap: Record<string, HifzStatus>;
  onUpdateHifz: (verseKey: string, status: HifzStatus) => void;
  onPlayTrack: (track: ActiveAudioTrack) => void;
}

function deterministicMask(verseKey: string, wordIdx: number, densityPct: number): boolean {
  let hash = 0;
  const seed = `${verseKey}:${wordIdx}`;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 100;
  }
  return hash < densityPct;
}

function normalizeArabicBase(input: string): string {
  return input
    .replace(/[\u064B-\u065F\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[^\u0621-\u064A]/g, '')
    .trim();
}

function matchesArabicWord(userInput: string, targetUthmani: string): boolean {
  const uWithAlif = normalizeArabicBase(userInput.replace(/\u0670/g, 'ا'));
  const uNoDagger = normalizeArabicBase(userInput.replace(/\u0670/g, ''));
  if (!uWithAlif && !uNoDagger) return false;
  const tNoDagger = normalizeArabicBase(targetUthmani.replace(/\u0670/g, ''));
  const tWithAlif = normalizeArabicBase(targetUthmani.replace(/\u0670/g, 'ا'));
  return (
    uWithAlif === tNoDagger ||
    uWithAlif === tWithAlif ||
    uNoDagger === tNoDagger ||
    uNoDagger === tWithAlif
  );
}

function evaluateVerseConfidence(wrong: number, hints: number): HifzStatus {
  if (wrong === 0 && hints === 0) return 'mastered';
  if ((hints === 0 && wrong <= 2) || (hints === 1 && wrong === 0)) return 'familiar';
  return 'needs_review';
}

function isTokenMaskedByMode(
  mode: RecallMode,
  verseKey: string,
  idx: number,
  maskDensity: number
): boolean {
  if (mode === 'first_word') return idx > 0;
  if (mode === 'cloze') return deterministicMask(verseKey, idx, maskDensity);
  return false;
}

function shuffleWords(tokens: WordToken[], seedKey: string): WordToken[] {
  const copy = [...tokens];
  let seed = 0;
  for (let i = 0; i < seedKey.length; i++) {
    seed += seedKey.charCodeAt(i) * (i + 1);
  }
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (seed * 9301 + 49297) % 233280;
    const j = seed % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export default function HifzLab({
  surahs,
  initialSurahNumber,
  selectedReciterId,
  hifzMap,
  onUpdateHifz,
  onPlayTrack,
}: HifzLabProps) {
  const { lang, copy, isRtl, surahTitle, localizeReciterName } = useI18n();
  const [surahNumber, setSurahNumber] = useState(initialSurahNumber || 67);
  const [surahDetail, setSurahDetail] = useState<SurahDetail | null>(null);
  const [tajweedMap, setTajweedMap] = useState<Record<string, string>>({});
  const [showTajweed, setShowTajweed] = useState(true);
  const [activeTajweedCat, setActiveTajweedCat] = useState<TajweedCategory | null>(null);
  const [loading, setLoading] = useState(true);

  const [fromAyah, setFromAyah] = useState(1);
  const [toAyah, setToAyah] = useState(10);
  const [mode, setMode] = useState<RecallMode>('first_word');
  const [maskDensity, setMaskDensity] = useState(50);
  const [showTranslations, setShowTranslations] = useState(lang !== 'ar');

  const [revealedWords, setRevealedWords] = useState<Record<string, boolean>>({});
  const [revealedVerses, setRevealedVerses] = useState<Record<string, boolean>>({});

  // Interactive veiled-word input & accuracy tracking
  const [activeSlotKey, setActiveSlotKey] = useState<string | null>(null);
  const [wordInput, setWordInput] = useState('');
  const [wordResult, setWordResult] = useState<Record<string, 'correct' | 'hinted'>>({});
  const [slotError, setSlotError] = useState(false);
  const [verseStats, setVerseStats] = useState<
    Record<string, { wrong: number; hints: number }>
  >({});

  // Scramble state
  const [scrambleAyahNum, setScrambleAyahNum] = useState(1);
  const [scrambleOriginal, setScrambleOriginal] = useState<WordToken[]>([]);
  const [scramblePool, setScramblePool] = useState<WordToken[]>([]);
  const [scrambleAnswer, setScrambleAnswer] = useState<WordToken[]>([]);
  const [scrambleLoading, setScrambleLoading] = useState(false);
  const [scrambleFeedback, setScrambleFeedback] = useState<'idle' | 'correct' | 'retry'>('idle');
  const [scrambleHadRetry, setScrambleHadRetry] = useState(false);

  useEffect(() => {
    setShowTranslations(lang !== 'ar');
  }, [lang]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setRevealedWords({});
    setRevealedVerses({});
    setActiveSlotKey(null);
    setWordInput('');
    setWordResult({});
    setSlotError(false);
    setVerseStats({});
    setTajweedMap({});

    fetchSurahDetail(surahNumber)
      .then((detail) => {
        if (cancelled) return;
        setSurahDetail(detail);
        setFromAyah(1);
        setToAyah(Math.min(10, detail.surah.verses_count));
        setScrambleAyahNum(1);
        setLoading(false);

        fetchSurahTajweedMap(surahNumber, detail.surah.pages)
          .then((map) => {
            if (!cancelled) setTajweedMap(map);
          })
          .catch(() => null);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [surahNumber]);

  const loadScrambleVerse = async (sNum: number, aNum: number) => {
    setScrambleLoading(true);
    setScrambleFeedback('idle');
    setScrambleHadRetry(false);
    setScrambleAnswer([]);
    try {
      const data = await fetchAyahWords(sNum, aNum);
      setScrambleOriginal(data.words);
      setScramblePool(shuffleWords(data.words, `${sNum}:${aNum}:${Date.now() % 7}`));
    } finally {
      setScrambleLoading(false);
    }
  };

  useEffect(() => {
    if (mode === 'scramble' && surahDetail) {
      const clamped = Math.max(fromAyah, Math.min(toAyah, scrambleAyahNum));
      if (clamped !== scrambleAyahNum) setScrambleAyahNum(clamped);
      loadScrambleVerse(surahDetail.surah.number, clamped);
    }
  }, [mode, surahDetail, scrambleAyahNum, fromAyah, toAyah]);

  const rangeVerses = useMemo(() => {
    if (!surahDetail) return [];
    const low = Math.max(1, Math.min(fromAyah, toAyah));
    const high = Math.min(surahDetail.surah.verses_count, Math.max(fromAyah, toAyah));
    return surahDetail.verses.filter((v) => v.ayah >= low && v.ayah <= high);
  }, [surahDetail, fromAyah, toAyah]);

  const rangeMasteredCount = rangeVerses.filter(
    (v) => hifzMap[v.verse_key] === 'mastered'
  ).length;

  const handlePlayAyah = async (verse: Verse) => {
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
      // ignore
    }
  };

  const handlePickScrambleWord = (token: WordToken) => {
    const nextAnswer = [...scrambleAnswer, token];
    setScrambleAnswer(nextAnswer);
    setScramblePool((prev) => prev.filter((t) => t.position !== token.position));

    if (nextAnswer.length === scrambleOriginal.length) {
      const isExact = nextAnswer.every(
        (t, idx) => t.arabic === scrambleOriginal[idx].arabic
      );
      if (isExact) {
        setScrambleFeedback('correct');
        onUpdateHifz(
          `${surahNumber}:${scrambleAyahNum}`,
          scrambleHadRetry ? 'familiar' : 'mastered'
        );
      } else {
        setScrambleFeedback('retry');
        setScrambleHadRetry(true);
        onUpdateHifz(`${surahNumber}:${scrambleAyahNum}`, 'needs_review');
      }
    } else {
      setScrambleFeedback('idle');
    }
  };

  const handleReturnScrambleWord = (token: WordToken) => {
    setScrambleAnswer((prev) => prev.filter((t) => t.position !== token.position));
    setScramblePool((prev) => [...prev, token]);
    setScrambleFeedback('idle');
  };

  const resetAllReveals = () => {
    setRevealedWords({});
    setRevealedVerses({});
    setActiveSlotKey(null);
    setWordInput('');
    setWordResult({});
    setSlotError(false);
    setVerseStats({});
  };

  const getNextHiddenIdx = (
    verseKey: string,
    wordsCount: number,
    nextRevealedMap: Record<string, boolean>
  ): number | null => {
    for (let i = 0; i < wordsCount; i++) {
      const k = `${verseKey}:${i}`;
      if (
        isTokenMaskedByMode(mode, verseKey, i, maskDensity) &&
        !nextRevealedMap[k]
      ) {
        return i;
      }
    }
    return null;
  };

  const handleSubmitWordCheck = (
    e: FormEvent,
    verse: Verse,
    words: string[],
    slotIdx: number
  ) => {
    e.preventDefault();
    const targetWord = words[slotIdx];
    const wordKey = `${verse.verse_key}:${slotIdx}`;
    if (!targetWord) return;

    if (matchesArabicWord(wordInput, targetWord)) {
      const nextRevealed = { ...revealedWords, [wordKey]: true };
      setRevealedWords(nextRevealed);
      setWordResult((prev) => ({ ...prev, [wordKey]: 'correct' }));
      setWordInput('');
      setSlotError(false);

      const nextIdx = getNextHiddenIdx(verse.verse_key, words.length, nextRevealed);
      if (nextIdx !== null) {
        setActiveSlotKey(`${verse.verse_key}:${nextIdx}`);
      } else {
        setActiveSlotKey(null);
        const curStats = verseStats[verse.verse_key] || { wrong: 0, hints: 0 };
        onUpdateHifz(
          verse.verse_key,
          evaluateVerseConfidence(curStats.wrong, curStats.hints)
        );
      }
    } else {
      setSlotError(true);
      setVerseStats((prev) => {
        const cur = prev[verse.verse_key] || { wrong: 0, hints: 0 };
        return {
          ...prev,
          [verse.verse_key]: { wrong: cur.wrong + 1, hints: cur.hints },
        };
      });
    }
  };

  const handleHintRevealWord = (verse: Verse, words: string[], slotIdx: number) => {
    const wordKey = `${verse.verse_key}:${slotIdx}`;
    const nextRevealed = { ...revealedWords, [wordKey]: true };
    const curStats = verseStats[verse.verse_key] || { wrong: 0, hints: 0 };
    const nextStats = { wrong: curStats.wrong, hints: curStats.hints + 1 };

    setRevealedWords(nextRevealed);
    setWordResult((prev) => ({ ...prev, [wordKey]: 'hinted' }));
    setVerseStats((prev) => ({ ...prev, [verse.verse_key]: nextStats }));
    setWordInput('');
    setSlotError(false);

    const nextIdx = getNextHiddenIdx(verse.verse_key, words.length, nextRevealed);
    if (nextIdx !== null) {
      setActiveSlotKey(`${verse.verse_key}:${nextIdx}`);
    } else {
      setActiveSlotKey(null);
      onUpdateHifz(
        verse.verse_key,
        evaluateVerseConfidence(nextStats.wrong, nextStats.hints)
      );
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 pb-24 space-y-6">
      <div className="rounded-2xl border border-emerald-700/25 dark:border-emerald-500/25 bg-gradient-to-br from-[#F2FAF6] via-white to-[#EEF7FA] dark:from-[#0E2019] dark:via-[#121C19] dark:to-[#0F1E22] p-6 space-y-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#DCE8E2] dark:border-[#1E2B26] pb-5">
          <div>
            <p className="text-xs font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-400">
              {copy.hifz.kicker}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#171B19] dark:text-[#EDF2EF] mt-0.5">
              {copy.hifz.title}
            </h1>
            <p className="text-sm text-[#5C6660] dark:text-[#98A69F] mt-1">
              {copy.hifz.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-mono-tabular">
            <span className="rounded-lg border border-emerald-600/30 bg-emerald-50 dark:bg-emerald-950/35 px-3 py-1.5 text-emerald-800 dark:text-emerald-300">
              {copy.hifz.rangeMastered}: <strong>{rangeMasteredCount}/{rangeVerses.length}</strong>
            </span>
            <button
              type="button"
              onClick={resetAllReveals}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-600/35 bg-amber-50 dark:bg-amber-950/30 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/40 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{copy.hifz.reVeilAll}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <label className="md:col-span-4 space-y-1.5 text-xs font-medium text-[#5C6660] dark:text-[#98A69F]">
            <span>{copy.hifz.surahLabel}</span>
            <select
              value={surahNumber}
              onChange={(e) => setSurahNumber(Number(e.target.value))}
              className="w-full rounded-lg border border-[#D4E2DB] dark:border-[#24352F] bg-white dark:bg-[#0E1714] px-3 py-2 text-sm text-[#171B19] dark:text-[#EDF2EF]"
            >
              {surahs.map((s) => (
                <option key={s.number} value={s.number}>
                  {s.number}. {surahTitle(s)} ({s.verses_count} {copy.hifz.ayahsUnit})
                </option>
              ))}
            </select>
          </label>

          <label className="md:col-span-2 space-y-1.5 text-xs font-medium text-[#5C6660] dark:text-[#98A69F]">
            <span>{copy.hifz.fromAyah}</span>
            <input
              type="number"
              min={1}
              max={surahDetail?.surah.verses_count || 286}
              value={fromAyah}
              onChange={(e) => setFromAyah(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-lg border border-[#D4E2DB] dark:border-[#24352F] bg-white dark:bg-[#0E1714] px-3 py-2 text-sm font-mono-tabular text-[#171B19] dark:text-[#EDF2EF]"
            />
          </label>

          <label className="md:col-span-2 space-y-1.5 text-xs font-medium text-[#5C6660] dark:text-[#98A69F]">
            <span>{copy.hifz.toAyah}</span>
            <input
              type="number"
              min={1}
              max={surahDetail?.surah.verses_count || 286}
              value={toAyah}
              onChange={(e) =>
                setToAyah(
                  Math.min(
                    surahDetail?.surah.verses_count || 286,
                    Math.max(1, Number(e.target.value) || 1)
                  )
                )
              }
              className="w-full rounded-lg border border-[#D4E2DB] dark:border-[#24352F] bg-white dark:bg-[#0E1714] px-3 py-2 text-sm font-mono-tabular text-[#171B19] dark:text-[#EDF2EF]"
            />
          </label>

          <div className="md:col-span-4 flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowTajweed((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                showTajweed
                  ? 'border-rose-600/40 bg-rose-50 text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/30 dark:text-rose-200'
                  : 'border-[#E5E2DA] dark:border-[#24352F] bg-white dark:bg-[#0E1714] text-[#171B19] dark:text-[#EDF2EF]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{showTajweed ? copy.hifz.tajweedOn : copy.hifz.tajweedOff}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowTranslations((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                showTranslations
                  ? 'border-cyan-600/40 bg-cyan-50 text-cyan-800 dark:border-cyan-500/40 dark:bg-cyan-950/30 dark:text-cyan-200'
                  : 'border-[#E5E2DA] dark:border-[#24352F] bg-white dark:bg-[#0E1714] text-[#171B19] dark:text-[#EDF2EF]'
              }`}
            >
              {showTranslations ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>{showTranslations ? copy.hifz.translationOn : copy.hifz.translationOff}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#EAE8DF] dark:bg-[#182420] p-1">
            {(
              [
                {
                  id: 'first_word',
                  label: copy.hifz.modeFirstWord,
                  activeClass: 'bg-gradient-to-r from-[#0F5E47] to-[#0E7490] text-white shadow-sm',
                },
                {
                  id: 'cloze',
                  label: copy.hifz.modeCloze,
                  activeClass: 'bg-gradient-to-r from-[#0E7490] to-[#2563EB] text-white shadow-sm',
                },
                {
                  id: 'blind',
                  label: copy.hifz.modeBlind,
                  activeClass: 'bg-gradient-to-r from-[#6D28D9] to-[#4338CA] text-white shadow-sm',
                },
                {
                  id: 'scramble',
                  label: copy.hifz.modeScramble,
                  activeClass: 'bg-gradient-to-r from-[#B45309] to-[#D97706] text-white shadow-sm',
                },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  mode === item.id
                    ? item.activeClass
                    : 'text-[#5C6660] dark:text-[#98A69F] hover:text-[#171B19] dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {mode === 'cloze' && (
            <label className="flex items-center gap-3 text-xs font-medium text-[#0E7490] dark:text-cyan-300">
              <span className="whitespace-nowrap font-mono-tabular">
                {copy.hifz.maskDensity}: {maskDensity}%
              </span>
              <input
                type="range"
                min={25}
                max={85}
                step={5}
                value={maskDensity}
                onChange={(e) => {
                  setMaskDensity(Number(e.target.value));
                  setRevealedWords({});
                }}
                className="w-36 accent-cyan-600 dark:accent-cyan-400 cursor-pointer"
              />
            </label>
          )}
        </div>

        {showTajweed && mode !== 'scramble' && (
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#DCE8E2] dark:border-[#1E2B26]">
            <span className="text-[11px] font-medium text-[#5C6660] dark:text-[#98A69F] me-1">
              {copy.hifz.tajweedOnRevealed}:
            </span>
            {TAJWEED_LEGEND.map((item) => {
              const active = activeTajweedCat === item.category;
              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() => setActiveTajweedCat(active ? null : item.category)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
                    active
                      ? item.activeBtnClass
                      : 'border-[#DCE5E0] dark:border-[#24352F] bg-white/80 dark:bg-[#101A16] text-[#171B19] dark:text-[#EDF2EF]'
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${active ? 'bg-white' : item.swatchClass}`} />
                  <span>{copy.tajweedStudio.legendNames[item.category]}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-sm text-[#5C6660] dark:text-[#98A69F] gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-emerald-700" />
          <span>{copy.hifz.preparingWorkspace}</span>
        </div>
      ) : mode === 'scramble' ? (
        <div className="rounded-2xl border border-amber-600/25 dark:border-amber-500/25 bg-gradient-to-br from-[#FFFBF2] via-white to-[#F7F9FB] dark:from-[#1B1710] dark:via-[#121C19] dark:to-[#101A1C] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DA] dark:border-[#1E2B26] pb-4">
            <div className="flex items-center gap-3">
              <label className="text-xs font-medium text-[#5C6660] dark:text-[#98A69F] flex items-center gap-2">
                <span>{copy.hifz.practiceAyah}</span>
                <select
                  value={scrambleAyahNum}
                  onChange={(e) => setScrambleAyahNum(Number(e.target.value))}
                  className="rounded-lg border border-amber-600/35 dark:border-amber-500/35 bg-white dark:bg-[#0E1714] px-2.5 py-1.5 text-xs font-mono-tabular text-[#171B19] dark:text-[#EDF2EF]"
                >
                  {rangeVerses.map((v) => (
                    <option key={v.verse_key} value={v.ayah}>
                      {v.verse_key}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex items-center gap-2">
              {rangeVerses.find((v) => v.ayah === scrambleAyahNum) && (
                <button
                  type="button"
                  onClick={() => {
                    const v = rangeVerses.find((x) => x.ayah === scrambleAyahNum);
                    if (v) handlePlayAyah(v);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600/35 bg-emerald-50 dark:bg-emerald-950/35 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-200 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>{copy.hifz.listenCue}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => loadScrambleVerse(surahNumber, scrambleAyahNum)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-600/35 bg-amber-50 dark:bg-amber-950/35 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:text-amber-200 cursor-pointer"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>{copy.hifz.reshuffle}</span>
              </button>
            </div>
          </div>

          {showTranslations && (
            <p className="text-sm text-[#4A5650] dark:text-[#B4C0BA] rounded-lg border border-cyan-600/20 bg-cyan-50/60 dark:bg-cyan-950/20 px-4 py-2.5">
              <strong className="text-cyan-800 dark:text-cyan-300">{copy.hifz.meaningCue}:</strong>{' '}
              <span dir="ltr">
                {(() => {
                  const targetVerse = rangeVerses.find((v) => v.ayah === scrambleAyahNum);
                  if (!targetVerse) return '';
                  return (
                    targetVerse.translations.sahih_international ||
                    Object.values(targetVerse.translations)[0] ||
                    ''
                  );
                })()}
              </span>
            </p>
          )}

          {scrambleLoading ? (
            <div className="py-12 text-center text-sm text-[#5C6660]">
              {copy.hifz.loadingTokens}
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-medium text-[#5C6660] dark:text-[#98A69F] mb-2">
                  {copy.hifz.reconstructedSequence}
                </p>
                <div
                  dir="rtl"
                  className="min-h-[84px] rounded-xl border border-emerald-600/25 dark:border-emerald-500/25 bg-[#F6FAF8] dark:bg-[#0E1714] p-4 flex flex-wrap gap-2.5 items-center"
                >
                  {scrambleAnswer.length === 0 ? (
                    <span dir={isRtl ? 'rtl' : 'ltr'} className="text-xs text-[#78837C]">
                      {copy.hifz.tapTilesHint}
                    </span>
                  ) : (
                    scrambleAnswer.map((token, idx) => {
                      const matchesSoFar =
                        scrambleOriginal[idx]?.arabic === token.arabic;
                      return (
                        <button
                          key={`ans-${token.position}`}
                          type="button"
                          onClick={() => handleReturnScrambleWord(token)}
                          className={`rounded-lg border px-3.5 py-2 font-quran text-2xl cursor-pointer transition-colors ${
                            matchesSoFar
                              ? 'border-emerald-600/45 bg-emerald-500/15 text-emerald-900 dark:text-emerald-200'
                              : 'border-rose-600/45 bg-rose-500/15 text-rose-900 dark:text-rose-200'
                          }`}
                        >
                          {token.arabic}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {scrambleFeedback === 'correct' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-600/40 bg-gradient-to-r from-emerald-500/15 to-cyan-500/10 px-4 py-3 text-sm text-emerald-900 dark:text-emerald-200">
                    <div className="flex items-center gap-2 font-medium">
                      <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                      <span>
                        {copy.hifz.exactMatch} · {surahNumber}:{scrambleAyahNum}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateHifz(`${surahNumber}:${scrambleAyahNum}`, 'mastered')
                      }
                      className="rounded-md bg-gradient-to-r from-[#0F5E47] to-[#0E7490] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      {copy.hifz.markMastered}
                    </button>
                  </div>
                  {showTajweed && tajweedMap[`${surahNumber}:${scrambleAyahNum}`] && (
                    <div className="rounded-xl border border-[#DCE5E0] dark:border-[#24352F] bg-white dark:bg-[#101A16] p-4">
                      <p className="text-[11px] font-semibold text-rose-700 dark:text-rose-300 mb-2">
                        {copy.hifz.tajweedVerification}
                      </p>
                      <p dir="rtl" lang="ar" className="font-quran text-2xl sm:text-3xl text-right leading-[2.2] text-[#171B19] dark:text-[#EDF2EF]">
                        {renderTajweedMarkup(
                          tajweedMap[`${surahNumber}:${scrambleAyahNum}`],
                          `scram-${surahNumber}-${scrambleAyahNum}`,
                          activeTajweedCat
                        )}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {scrambleFeedback === 'retry' && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-600/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-900 dark:text-rose-200">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{copy.hifz.orderDiffers}</span>
                </div>
              )}

              <div>
                <p className="text-xs font-medium text-[#5C6660] dark:text-[#98A69F] mb-2">
                  {copy.hifz.availableTiles}
                </p>
                <div dir="rtl" className="flex flex-wrap gap-2.5">
                  {scramblePool.map((token, idx) => {
                    const tileTint = [
                      'border-emerald-600/30 hover:border-emerald-600 bg-emerald-50/40 dark:bg-emerald-950/20',
                      'border-cyan-600/30 hover:border-cyan-600 bg-cyan-50/40 dark:bg-cyan-950/20',
                      'border-indigo-600/30 hover:border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/20',
                      'border-amber-600/30 hover:border-amber-600 bg-amber-50/40 dark:bg-amber-950/20',
                    ][idx % 4];
                    return (
                      <button
                        key={`pool-${token.position}`}
                        type="button"
                        onClick={() => handlePickScrambleWord(token)}
                        className={`rounded-lg border px-4 py-2 font-quran text-2xl text-[#171B19] dark:text-[#EDF2EF] cursor-pointer transition-colors ${tileTint}`}
                      >
                        {token.arabic}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#DCE5E0] dark:border-[#1E2B26] bg-white dark:bg-[#121C19] divide-y divide-[#E5E2DA] dark:divide-[#1E2B26]">
          {rangeVerses.map((verse) => {
            const words = verse.arabic.trim().split(/\s+/);
            const fullRevealed = !!revealedVerses[verse.verse_key];
            const status = hifzMap[verse.verse_key];
            const tajweedMarkup = tajweedMap[verse.verse_key];
            const stats = verseStats[verse.verse_key] || { wrong: 0, hints: 0 };

            const hasRemainingHidden =
              !fullRevealed &&
              (mode === 'first_word' || mode === 'cloze') &&
              words.some(
                (_, idx) =>
                  isTokenMaskedByMode(mode, verse.verse_key, idx, maskDensity) &&
                  !revealedWords[`${verse.verse_key}:${idx}`]
              );

            const activeIdxInVerse =
              activeSlotKey && activeSlotKey.startsWith(`${verse.verse_key}:`)
                ? Number(activeSlotKey.split(':').pop())
                : null;
            const showInputPanel =
              hasRemainingHidden &&
              activeIdxInVerse !== null &&
              !Number.isNaN(activeIdxInVerse) &&
              !revealedWords[`${verse.verse_key}:${activeIdxInVerse}`];

            return (
              <div key={verse.verse_key} className="px-6 py-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center justify-center rounded-md border border-emerald-600/30 bg-emerald-50 dark:bg-emerald-950/35 px-2.5 py-1 font-mono-tabular text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                      {verse.verse_key}
                    </span>
                    {(stats.wrong > 0 || stats.hints > 0) && (
                      <span className="text-[11px] font-mono-tabular text-[#5C6660] dark:text-[#98A69F]">
                        {stats.wrong > 0 && `${copy.hifz.errorsCountLabel} ${stats.wrong}`}
                        {stats.wrong > 0 && stats.hints > 0 ? ' · ' : ''}
                        {stats.hints > 0 && `${copy.hifz.hintsCountLabel} ${stats.hints}`}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handlePlayAyah(verse)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-emerald-600/30 bg-emerald-50/80 dark:bg-emerald-950/30 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>{copy.hifz.listen}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (!fullRevealed && hasRemainingHidden && !status) {
                          onUpdateHifz(verse.verse_key, 'needs_review');
                        }
                        if (activeSlotKey?.startsWith(`${verse.verse_key}:`)) {
                          setActiveSlotKey(null);
                          setSlotError(false);
                        }
                        setRevealedVerses((prev) => ({
                          ...prev,
                          [verse.verse_key]: !fullRevealed,
                        }));
                      }}
                      className="inline-flex items-center gap-1.5 rounded-md border border-indigo-600/30 bg-indigo-50/80 dark:bg-indigo-950/30 px-2.5 py-1.5 text-xs font-semibold text-indigo-800 dark:text-indigo-200 hover:bg-indigo-100 cursor-pointer"
                    >
                      {fullRevealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      <span>{fullRevealed ? copy.hifz.veilVerse : copy.hifz.revealVerse}</span>
                    </button>
                  </div>
                </div>

                {mode === 'blind' && !fullRevealed ? (
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedVerses((prev) => ({
                        ...prev,
                        [verse.verse_key]: true,
                      }))
                    }
                    className="w-full rounded-xl border border-dashed border-violet-500/45 bg-gradient-to-r from-violet-50/70 via-indigo-50/50 to-cyan-50/60 dark:from-violet-950/25 dark:via-indigo-950/20 dark:to-cyan-950/20 py-8 px-4 text-center cursor-pointer hover:border-violet-600 transition-colors"
                  >
                    <p className="text-sm font-medium text-violet-900 dark:text-violet-200">
                      {copy.hifz.blindPrompt.replace('{key}', verse.verse_key)}
                    </p>
                  </button>
                ) : fullRevealed && showTajweed && tajweedMarkup ? (
                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-quran text-3xl text-right leading-[2.25] text-[#171B19] dark:text-[#EDF2EF]"
                  >
                    {renderTajweedMarkup(
                      tajweedMarkup,
                      `hifz-${verse.verse_key}`,
                      activeTajweedCat
                    )}
                  </p>
                ) : (
                  <div dir="rtl" className="flex flex-wrap gap-2 items-center leading-loose">
                    {words.map((word, idx) => {
                      const wordKey = `${verse.verse_key}:${idx}`;
                      const isMasked = isTokenMaskedByMode(
                        mode,
                        verse.verse_key,
                        idx,
                        maskDensity
                      );
                      const isHidden =
                        !fullRevealed && !revealedWords[wordKey] && isMasked;
                      const isActiveSlot = activeSlotKey === wordKey;
                      const outcome = wordResult[wordKey];

                      return isHidden ? (
                        <button
                          key={wordKey}
                          type="button"
                          onClick={() => {
                            setActiveSlotKey(wordKey);
                            setWordInput('');
                            setSlotError(false);
                          }}
                          aria-label={`${idx + 1}`}
                          className={`inline-flex items-center justify-center rounded-md border px-3 py-1.5 min-w-[64px] h-11 text-xs font-mono-tabular cursor-pointer transition-all ${
                            isActiveSlot
                              ? 'border-solid border-emerald-600 ring-2 ring-emerald-500/35 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 font-semibold'
                              : 'border-dashed border-cyan-600/45 bg-cyan-50/70 dark:border-cyan-500/35 dark:bg-cyan-950/25 text-cyan-800 dark:text-cyan-300 hover:border-emerald-600'
                          }`}
                        >
                          ••••
                        </button>
                      ) : (
                        <span
                          key={wordKey}
                          lang="ar"
                          className={`font-quran text-3xl px-1.5 py-0.5 rounded-md ${
                            outcome === 'correct'
                              ? 'bg-emerald-500/12 text-emerald-900 dark:text-emerald-200'
                              : outcome === 'hinted'
                              ? 'bg-amber-500/12 text-amber-900 dark:text-amber-200'
                              : 'text-[#171B19] dark:text-[#EDF2EF]'
                          }`}
                        >
                          {word}
                        </span>
                      );
                    })}
                  </div>
                )}

                {showInputPanel && activeIdxInVerse !== null ? (
                  <form
                    onSubmit={(e) =>
                      handleSubmitWordCheck(e, verse, words, activeIdxInVerse)
                    }
                    className="rounded-xl border border-emerald-600/30 dark:border-emerald-500/30 bg-[#F4FAF7] dark:bg-[#0E1A16] p-3.5 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        dir="rtl"
                        lang="ar"
                        autoFocus
                        value={wordInput}
                        onChange={(e) => {
                          setWordInput(e.target.value);
                          if (slotError) setSlotError(false);
                        }}
                        placeholder={copy.hifz.typeWordPlaceholder}
                        className="flex-1 min-w-[180px] rounded-lg border border-emerald-600/35 dark:border-[#24352F] bg-white dark:bg-[#121C19] px-3.5 py-2 text-lg font-quran text-[#171B19] dark:text-[#EDF2EF] focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#0F5E47] to-[#0E7490] px-4 py-2 text-xs font-semibold text-white shadow-xs cursor-pointer hover:opacity-95"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>{copy.hifz.checkWord}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleHintRevealWord(verse, words, activeIdxInVerse)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-600/35 bg-amber-50 dark:bg-amber-950/35 px-3 py-2 text-xs font-semibold text-amber-800 dark:text-amber-300 cursor-pointer hover:bg-amber-100"
                      >
                        <HelpCircle className="h-3.5 w-3.5" />
                        <span>{copy.hifz.hintReveal}</span>
                      </button>
                    </div>
                    {slotError && (
                      <p className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{copy.hifz.wrongWordFeedback}</span>
                      </p>
                    )}
                  </form>
                ) : (
                  hasRemainingHidden && (
                    <p className="text-xs text-[#5C6660] dark:text-[#98A69F]">
                      {copy.hifz.clickBlankPrompt}
                    </p>
                  )
                )}

                {showTranslations && (
                  <p dir="ltr" className="text-sm leading-relaxed text-[#4E5A53] dark:text-[#B4C0BA] text-left">
                    {verse.translations.sahih_international ||
                      Object.values(verse.translations)[0]}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs text-[#5C6660] dark:text-[#98A69F]">
                    {copy.hifz.confidence}
                  </span>
                  <span className="text-[11px] text-[#78837C] dark:text-[#7D8C85] me-1">
                    {copy.hifz.autoConfidenceHint}
                  </span>
                  {(
                    [
                      { id: 'needs_review', label: copy.hifz.needsReview },
                      { id: 'familiar', label: copy.hifz.familiar },
                      { id: 'mastered', label: copy.hifz.mastered },
                    ] as const
                  ).map((level) => {
                    const active = status === level.id;
                    return (
                      <button
                        key={level.id}
                        type="button"
                        onClick={() => onUpdateHifz(verse.verse_key, level.id)}
                        className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold border transition-all cursor-pointer ${
                          active
                            ? level.id === 'mastered'
                              ? 'border-emerald-700 bg-gradient-to-r from-[#0F5E47] to-[#059669] text-white shadow-xs'
                              : level.id === 'familiar'
                              ? 'border-cyan-700 bg-gradient-to-r from-[#0E7490] to-[#0284C7] text-white shadow-xs'
                              : 'border-amber-700 bg-gradient-to-r from-[#B45309] to-[#D97706] text-white shadow-xs'
                            : 'border-[#E5E2DA] dark:border-[#24352F] text-[#5C6660] dark:text-[#98A69F] hover:text-[#171B19] dark:hover:text-white'
                        }`}
                      >
                        {active && <CheckCircle2 className="h-3 w-3" />}
                        <span>{level.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
