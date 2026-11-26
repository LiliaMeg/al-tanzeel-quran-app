import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Compass,
  HandHeart,
  Layers,
  LogIn,
  Play,
  RefreshCw,
  ScrollText,
  Search,
  ShieldCheck,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useUserSession } from '../contexts/UserSessionContext';
import { useI18n } from '../i18n/I18nContext';
import {
  fetchAyahAudio,
  fetchIslamicEvents,
  fetchPrayerTimes,
  fetchRandomAyah,
  fetchTodayHijri,
} from '../services/api';
import {
  ActiveAudioTrack,
  AppTab,
  BookmarkEntry,
  HifzStatus,
  HijriTodayData,
  IslamicEventsData,
  PrayerTimesData,
  SurahSummary,
  Verse,
} from '../types/quran';
import { CompanionMode } from './CompanionStudio';
import { ShamsaMedallion } from './GeometricArt';
import { MushafViewMode } from './MushafWorkspace';

interface OverviewPageProps {
  surahs: SurahSummary[];
  loadingSurahs: boolean;
  bookmarks: BookmarkEntry[];
  hifzMap: Record<string, HifzStatus>;
  notesCount: number;
  lastSurahNumber: number;
  lastMushafPage: number;
  selectedReciterId: number;
  onOpenSurah: (surahNumber: number, ayahNumber?: number) => void;
  onOpenMushafMode: (mode: MushafViewMode, pageNumber?: number) => void;
  onOpenHifzSubTab: (subTab: 'recall' | 'mutashabihat') => void;
  onOpenCompanionMode: (mode: CompanionMode) => void;
  onNavigateTab: (tab: AppTab) => void;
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

const FEATURED_SURAHS = [
  {
    number: 1,
    tint: 'border-emerald-600/30 bg-emerald-50/75 dark:border-emerald-500/25 dark:bg-emerald-950/30 hover:border-emerald-600',
    numColor: 'text-emerald-800 dark:text-emerald-300',
  },
  {
    number: 2,
    tint: 'border-cyan-600/30 bg-cyan-50/75 dark:border-cyan-500/25 dark:bg-cyan-950/30 hover:border-cyan-600',
    numColor: 'text-cyan-800 dark:text-cyan-300',
  },
  {
    number: 18,
    tint: 'border-amber-600/30 bg-amber-50/75 dark:border-amber-500/25 dark:bg-amber-950/25 hover:border-amber-600',
    numColor: 'text-amber-800 dark:text-amber-300',
  },
  {
    number: 36,
    tint: 'border-rose-600/30 bg-rose-50/70 dark:border-rose-500/25 dark:bg-rose-950/25 hover:border-rose-600',
    numColor: 'text-rose-800 dark:text-rose-300',
  },
  {
    number: 55,
    tint: 'border-indigo-600/30 bg-indigo-50/75 dark:border-indigo-500/25 dark:bg-indigo-950/30 hover:border-indigo-600',
    numColor: 'text-indigo-800 dark:text-indigo-300',
  },
  {
    number: 67,
    tint: 'border-teal-600/30 bg-teal-50/75 dark:border-teal-500/25 dark:bg-teal-950/30 hover:border-teal-600',
    numColor: 'text-teal-800 dark:text-teal-300',
  },
];

export default function OverviewPage({
  surahs,
  loadingSurahs,
  bookmarks,
  hifzMap,
  notesCount,
  lastSurahNumber,
  lastMushafPage,
  selectedReciterId,
  onOpenSurah,
  onOpenMushafMode,
  onOpenHifzSubTab,
  onOpenCompanionMode,
  onNavigateTab,
  onPlayTrack,
  onOpenTafsir,
}: OverviewPageProps) {
  const {
    lang,
    isRtl,
    copy,
    surahTitle,
    revelationLabel,
    prayerName,
    hijriMonthName,
    localizeEvent,
    localizeReciterName,
  } = useI18n();
  const { user, authReady, signingIn, authError, signInWithGoogle } =
    useUserSession();

  const [hijri, setHijri] = useState<HijriTodayData | null>(null);
  const [events, setEvents] = useState<IslamicEventsData | null>(null);
  const [prayerSummary, setPrayerSummary] = useState<PrayerTimesData | null>(null);
  const [dailyAyah, setDailyAyah] = useState<{
    surah: {
      number: number;
      name_arabic: string;
      name_english: string;
      name_translation: string;
    };
    verse: Verse;
  } | null>(null);
  const [loadingDaily, setLoadingDaily] = useState(true);
  const [surahFilter, setSurahFilter] = useState('');

  const loadDailyAyah = () => {
    setLoadingDaily(true);
    fetchRandomAyah()
      .then((res) => {
        setDailyAyah(res);
        setLoadingDaily(false);
      })
      .catch(() => setLoadingDaily(false));
  };

  useEffect(() => {
    fetchTodayHijri().then(setHijri).catch(() => null);
    fetchIslamicEvents().then(setEvents).catch(() => null);
    fetchPrayerTimes(35.1899, -0.6309).then(setPrayerSummary).catch(() => null);
    loadDailyAyah();
  }, []);

  const masteredCount = Object.values(hifzMap).filter((s) => s === 'mastered').length;
  const lastSurah = surahs.find((s) => s.number === lastSurahNumber);

  const filteredSurahs = surahs
    .filter((s) => {
      const q = surahFilter.trim().toLowerCase();
      if (!q) return true;
      return (
        s.name_english.toLowerCase().includes(q) ||
        s.name_translation.toLowerCase().includes(q) ||
        s.name_arabic.includes(q) ||
        String(s.number) === q
      );
    })
    .slice(0, surahFilter.trim() ? 30 : 12);

  const handlePlayDaily = async () => {
    if (!dailyAyah) return;
    try {
      const audioData = await fetchAyahAudio(
        dailyAyah.surah.number,
        dailyAyah.verse.ayah
      );
      const reciter =
        audioData.reciters.find((r) => r.id === selectedReciterId) ||
        audioData.reciters[0];
      if (!reciter) return;
      onPlayTrack({
        verseKey: dailyAyah.verse.verse_key,
        surahNumber: dailyAyah.surah.number,
        surahName: surahTitle(dailyAyah.surah),
        ayahNumber: dailyAyah.verse.ayah,
        audioUrl: reciter.audio_url,
        reciterName: localizeReciterName(reciter.name),
      });
    } catch {
      // ignore
    }
  };

  const nextUpcomingEvent = (() => {
    if (!events || !hijri) {
      return events?.next_event?.name
        ? localizeEvent({ name: events.next_event.name, description: '' }).name
        : null;
    }
    const parts = hijri.hijri.date.split('-').map(Number);
    const curM = parts[1] || 6;
    const curD = parts[2] || 15;
    const curLinear = (curM - 1) * 29.53 + curD;
    const sorted = [...events.events].sort((a, b) => {
      const aLin = (a.month - 1) * 29.53 + a.day;
      const bLin = (b.month - 1) * 29.53 + b.day;
      const aDiff = aLin >= curLinear ? aLin - curLinear : 354.36 - curLinear + aLin;
      const bDiff = bLin >= curLinear ? bLin - curLinear : 354.36 - curLinear + bLin;
      return aDiff - bDiff;
    });
    const first = sorted[0];
    return first ? localizeEvent(first).name : null;
  })();

  const formattedHijriLine = (() => {
    if (!hijri) return copy.home.lunarCalendarFallback;
    const parts = hijri.hijri.date.split('-').map(Number);
    const d = parts[2] || '';
    const m = parts[1] ? hijriMonthName(parts[1]) : hijri.hijri.month_name_arabic;
    if (lang === 'ar') {
      return `${d} ${m} ${hijri.hijri.year} هـ`;
    }
    return hijri.hijri.formatted;
  })();

  const arrowDirClass = isRtl ? 'rotate-180' : '';

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 pb-24 space-y-10">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-emerald-700/25 dark:border-emerald-500/20 bg-gradient-to-br from-white via-[#FBF8F0] to-emerald-50/60 dark:from-[#101A16] dark:via-[#0F1B1D] dark:to-[#11221C] p-7 sm:p-10 geometric-backdrop shadow-xs">
          <div className="space-y-5">
            <p className="text-xs sm:text-sm font-semibold bg-gradient-to-r from-[#0F5E47] via-[#0E7490] to-[#B45309] dark:from-emerald-300 dark:via-cyan-300 dark:to-amber-300 bg-clip-text text-transparent">
              {formattedHijriLine}
              {nextUpcomingEvent ? ` · ${copy.home.nextPrefix} ${nextUpcomingEvent}` : ''}
              {prayerSummary?.current_status?.next_prayer
                ? ` · ${copy.home.nextPrayerPrefix} ${prayerName(prayerSummary.current_status.next_prayer)}`
                : ''}
            </p>

            <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#141B18] dark:text-[#EDF4F2] leading-[1.16] [text-wrap:balance]">
              <span
                dir={lang === 'ar' ? 'rtl' : 'ltr'}
                lang={lang}
                className={`${
                  lang === 'ar' ? 'font-quran text-4xl sm:text-5xl' : 'font-display'
                } text-[#0F5E47] dark:text-emerald-300 me-2`}
              >
                {lang === 'ar' ? 'التنزيل' : 'Al-Tanzeel'}
              </span>
              — {copy.home.heroHeadline}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-[#46524C] dark:text-[#B4C0BA]">
              {copy.home.heroDescription}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenSurah(lastSurahNumber || 1)}
              className="tactile-btn inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#0F5E47] via-[#0E7490] to-[#0D9488] hover:opacity-95 px-5 py-3 text-sm font-semibold text-white shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="h-4 w-4" />
              <span>
                {lastSurah
                  ? `${copy.home.continueSurah} ${surahTitle(lastSurah)}`
                  : copy.home.openReader}
              </span>
              <ArrowRight className={`h-4 w-4 ${arrowDirClass}`} />
            </button>

            <button
              type="button"
              onClick={() => onOpenMushafMode('page', lastMushafPage || 1)}
              className="tactile-btn inline-flex items-center gap-2 rounded-xl border border-amber-600/40 dark:border-amber-500/35 bg-amber-50/90 dark:bg-amber-950/35 px-4 py-3 text-sm font-semibold text-amber-950 dark:text-amber-200 hover:border-amber-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Layers className="h-4 w-4 text-amber-700 dark:text-amber-300" />
              <span>
                {copy.home.tajweedMushafPage} {lastMushafPage}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenMushafMode('search')}
              className="tactile-btn inline-flex items-center gap-2 rounded-xl border border-indigo-600/30 dark:border-indigo-500/35 bg-indigo-50/80 dark:bg-indigo-950/35 px-4 py-3 text-sm font-semibold text-indigo-950 dark:text-indigo-200 hover:border-indigo-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Search className="h-4 w-4 text-indigo-700 dark:text-indigo-300" />
              <span>{copy.home.searchQuran}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 overflow-hidden rounded-2xl border border-amber-600/35 dark:border-amber-500/30 bg-[#0A1F1B] text-white shadow-sm">
          <ShamsaMedallion />
        </div>
      </section>

      <section aria-label={copy.home.quickActionsTitle} className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-[#141B18] dark:text-[#EDF4F2]">
            {copy.home.quickActionsTitle}
          </h2>
          <p className="text-xs text-[#54605A] dark:text-[#98A69F]">
            {copy.home.quickActionsSub}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <button
            type="button"
            onClick={() => onOpenMushafMode('page', lastMushafPage || 1)}
            className="tactile-btn flex flex-col items-start gap-2 rounded-xl border border-emerald-600/30 dark:border-emerald-500/30 bg-gradient-to-br from-emerald-50/90 to-white dark:from-emerald-950/35 dark:to-[#101A16] p-4 text-start hover:border-emerald-600 shadow-xs cursor-pointer"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-xs">
              <BookOpen className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#141B18] dark:text-[#EDF4F2]">
                {copy.home.qaMushafTitle}
              </p>
              <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80">
                {copy.home.qaMushafSub}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenHifzSubTab('recall')}
            className="tactile-btn flex flex-col items-start gap-2 rounded-xl border border-blue-600/30 dark:border-blue-500/30 bg-gradient-to-br from-blue-50/90 to-white dark:from-blue-950/35 dark:to-[#101A16] p-4 text-start hover:border-blue-600 shadow-xs cursor-pointer"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs">
              <Volume2 className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#141B18] dark:text-[#EDF4F2]">
                {copy.home.qaHifzTitle}
              </p>
              <p className="text-xs text-blue-800/80 dark:text-blue-300/80">
                {copy.home.qaHifzSub}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenHifzSubTab('mutashabihat')}
            className="tactile-btn flex flex-col items-start gap-2 rounded-xl border border-amber-600/35 dark:border-amber-500/30 bg-gradient-to-br from-amber-50/95 to-white dark:from-amber-950/30 dark:to-[#101A16] p-4 text-start hover:border-amber-600 shadow-xs cursor-pointer"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-600 text-white shadow-xs">
              <Layers className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#141B18] dark:text-[#EDF4F2]">
                {copy.home.qaMutashabihatTitle}
              </p>
              <p className="text-xs text-amber-800/85 dark:text-amber-300/80">
                {copy.home.qaMutashabihatSub}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('prayer')}
            className="tactile-btn flex flex-col items-start gap-2 rounded-xl border border-cyan-600/30 dark:border-cyan-500/30 bg-gradient-to-br from-cyan-50/90 to-white dark:from-cyan-950/35 dark:to-[#101A16] p-4 text-start hover:border-cyan-600 shadow-xs cursor-pointer"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-600 text-white shadow-xs">
              <Compass className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#141B18] dark:text-[#EDF4F2]">
                {copy.home.qaPrayerTitle}
              </p>
              <p className="text-xs text-cyan-800/80 dark:text-cyan-300/80">
                {copy.home.qaPrayerSub}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenCompanionMode('duas')}
            className="tactile-btn flex flex-col items-start gap-2 rounded-xl border border-violet-600/30 dark:border-violet-500/30 bg-gradient-to-br from-violet-50/90 to-white dark:from-violet-950/35 dark:to-[#101A16] p-4 text-start hover:border-violet-600 shadow-xs cursor-pointer"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-600 text-white shadow-xs">
              <HandHeart className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#141B18] dark:text-[#EDF4F2]">
                {copy.home.qaDuasTitle}
              </p>
              <p className="text-xs text-violet-800/80 dark:text-violet-300/80">
                {copy.home.qaDuasSub}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenCompanionMode('names')}
            className="tactile-btn flex flex-col items-start gap-2 rounded-xl border border-rose-600/30 dark:border-rose-500/30 bg-gradient-to-br from-rose-50/90 to-white dark:from-rose-950/35 dark:to-[#101A16] p-4 text-start hover:border-rose-600 shadow-xs cursor-pointer"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-600 text-white shadow-xs">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#141B18] dark:text-[#EDF4F2]">
                {copy.home.qaNamesTitle}
              </p>
              <p className="text-xs text-rose-800/80 dark:text-rose-300/80">
                {copy.home.qaNamesSub}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenCompanionMode('hadith')}
            className="tactile-btn flex flex-col items-start gap-2 rounded-xl border border-indigo-600/30 dark:border-indigo-500/30 bg-gradient-to-br from-indigo-50/90 to-white dark:from-indigo-950/35 dark:to-[#101A16] p-4 text-start hover:border-indigo-600 shadow-xs cursor-pointer"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
              <ScrollText className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#141B18] dark:text-[#EDF4F2]">
                {copy.home.qaHadithTitle}
              </p>
              <p className="text-xs text-indigo-800/80 dark:text-indigo-300/80">
                {copy.home.qaHadithSub}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenCompanionMode('zakat')}
            className="tactile-btn flex flex-col items-start gap-2 rounded-xl border border-teal-600/30 dark:border-teal-500/30 bg-gradient-to-br from-teal-50/90 to-white dark:from-teal-950/35 dark:to-[#101A16] p-4 text-start hover:border-teal-600 shadow-xs cursor-pointer"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600 text-white shadow-xs">
              <Calculator className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#141B18] dark:text-[#EDF4F2]">
                {copy.home.qaZakatTitle}
              </p>
              <p className="text-xs text-teal-800/80 dark:text-teal-300/80">
                {copy.home.qaZakatSub}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenMushafMode('search')}
            className="tactile-btn flex flex-col items-start gap-2 rounded-xl border border-orange-600/30 dark:border-orange-500/30 bg-gradient-to-br from-orange-50/90 to-white dark:from-orange-950/30 dark:to-[#101A16] p-4 text-start hover:border-orange-600 shadow-xs cursor-pointer"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-600 text-white shadow-xs">
              <Search className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#141B18] dark:text-[#EDF4F2]">
                {copy.home.qaSearchTitle}
              </p>
              <p className="text-xs text-orange-800/80 dark:text-orange-300/80">
                {copy.home.qaSearchSub}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenMushafMode('tajweed')}
            className="tactile-btn flex flex-col items-start gap-2 rounded-xl border border-[#0F5E47] bg-gradient-to-br from-[#0F5E47] via-[#0E7490] to-[#B45309] p-4 text-start text-white hover:opacity-95 shadow-xs cursor-pointer"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/20 text-amber-200">
              <Play className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold">{copy.home.qaTajweedTitle}</p>
              <p className="text-xs text-amber-100/90">{copy.home.qaTajweedSub}</p>
            </div>
          </button>
        </div>
      </section>

      {authReady && !user && (
        <section className="rounded-2xl border border-emerald-600/25 dark:border-emerald-500/25 bg-gradient-to-r from-emerald-50/80 via-white to-cyan-50/75 dark:from-emerald-950/30 dark:via-[#101A16] dark:to-cyan-950/25 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600/15 text-[#0F5E47] dark:text-emerald-300">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-[#141A17] dark:text-[#EDF2EF]">
                {copy.nav.guestBannerTitle}
              </p>
              <p className="text-xs leading-relaxed text-[#54605A] dark:text-[#98A69F] max-w-2xl">
                {copy.nav.guestBannerBody}
              </p>
              {authError && (
                <p className="text-xs font-medium text-rose-700 dark:text-rose-300 pt-1">
                  {copy.nav.signInError}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            disabled={signingIn}
            onClick={() => void signInWithGoogle()}
            className="tactile-btn inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F5E47] to-[#0E7490] hover:opacity-95 px-4 py-2.5 text-xs font-semibold text-white shadow-xs whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>{signingIn ? copy.nav.signingIn : copy.nav.signIn}</span>
          </button>
        </section>
      )}

      <section
        aria-label={copy.home.statMastered}
        className="grid grid-cols-2 lg:grid-cols-4 border border-[#DFDBD0] dark:border-[#1D2B25] rounded-2xl bg-white dark:bg-[#101A16] divide-y lg:divide-y-0 lg:divide-x divide-[#DFDBD0] dark:divide-[#1D2B25] overflow-hidden shadow-xs"
      >
        <div className="p-6 space-y-1 bg-gradient-to-br from-emerald-50/50 to-transparent dark:from-emerald-950/20">
          <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
            {copy.home.statMastered}
          </p>
          <p className="font-display text-2xl font-semibold tabular-nums text-[#0F5E47] dark:text-emerald-300">
            {masteredCount}
          </p>
          <p className="text-xs text-[#54605A] dark:text-[#7D8C85]">
            {copy.home.statMasteredSub}
          </p>
        </div>

        <div className="p-6 space-y-1 bg-gradient-to-br from-cyan-50/50 to-transparent dark:from-cyan-950/20">
          <p className="text-xs font-medium text-cyan-800 dark:text-cyan-300">
            {copy.home.statBookmarks}
          </p>
          <p className="font-display text-2xl font-semibold tabular-nums text-[#0E7490] dark:text-cyan-300">
            {bookmarks.length}
          </p>
          <p className="text-xs text-[#54605A] dark:text-[#7D8C85]">
            {copy.home.statBookmarksSub}
          </p>
        </div>

        <div className="p-6 space-y-1 bg-gradient-to-br from-amber-50/50 to-transparent dark:from-amber-950/20">
          <p className="text-xs font-medium text-amber-800 dark:text-amber-300">
            {copy.home.statNotes}
          </p>
          <p className="font-display text-2xl font-semibold tabular-nums text-amber-700 dark:text-amber-300">
            {notesCount}
          </p>
          <p className="text-xs text-[#54605A] dark:text-[#7D8C85]">
            {copy.home.statNotesSub}
          </p>
        </div>

        <div className="p-6 space-y-1 bg-gradient-to-br from-indigo-50/50 to-transparent dark:from-indigo-950/20">
          <p className="text-xs font-medium text-indigo-800 dark:text-indigo-300">
            {copy.home.statPage}
          </p>
          <p className="font-display text-2xl font-semibold tabular-nums text-indigo-700 dark:text-indigo-300">
            {copy.home.pageWord} {lastMushafPage}
          </p>
          <p className="text-xs text-[#54605A] dark:text-[#7D8C85]">
            {copy.home.statPageSub}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-amber-600/30 dark:border-amber-500/25 bg-gradient-to-br from-amber-50/55 via-white to-emerald-50/45 dark:from-[#141E19] dark:via-[#101A16] dark:to-[#0E1B1B] p-7 space-y-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DFDBD0] dark:border-[#1D2B25] pb-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#141A17] dark:text-[#EDF2EF]">
              {copy.home.dailyTitle}
            </h2>
            <p className="text-xs font-medium text-[#0E7490] dark:text-cyan-300">
              {dailyAyah
                ? `${surahTitle(dailyAyah.surah)} · ${dailyAyah.verse.verse_key}`
                : copy.home.dailyFetching}
            </p>
          </div>
          <button
            type="button"
            onClick={loadDailyAyah}
            aria-label={copy.home.anotherAyah}
            className="tactile-btn inline-flex items-center gap-1.5 rounded-xl border border-amber-600/35 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-950/30 px-3.5 py-2 text-xs font-semibold text-amber-900 dark:text-amber-200 hover:border-amber-600 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingDaily ? 'animate-spin' : ''}`} />
            <span>{copy.home.anotherAyah}</span>
          </button>
        </div>

        {dailyAyah ? (
          <div className="space-y-5">
            <p
              dir="rtl"
              lang="ar"
              className="font-quran text-2xl sm:text-3xl text-right text-[#0F5E47] dark:text-emerald-200"
            >
              {dailyAyah.verse.arabic}
            </p>
            {lang !== 'ar' && (
              <p
                dir="ltr"
                className="text-base leading-relaxed text-[#39423D] dark:text-[#C8D3CD] text-start"
              >
                {dailyAyah.verse.translations.sahih_international ||
                  Object.values(dailyAyah.verse.translations)[0]}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handlePlayDaily}
                className="tactile-btn inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F5E47] to-[#0E7490] hover:opacity-95 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                <span>{copy.home.listen}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenTafsir({
                    surahNumber: dailyAyah.surah.number,
                    surahName: surahTitle(dailyAyah.surah),
                    ayahNumber: dailyAyah.verse.ayah,
                    verseKey: dailyAyah.verse.verse_key,
                    arabic: dailyAyah.verse.arabic,
                    translation:
                      dailyAyah.verse.translations.sahih_international || '',
                  })
                }
                className="tactile-btn inline-flex items-center gap-2 rounded-xl border border-indigo-600/30 dark:border-indigo-500/30 bg-indigo-50/70 dark:bg-indigo-950/30 px-4 py-2 text-xs font-semibold text-indigo-900 dark:text-indigo-200 hover:border-indigo-600 cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>{copy.home.readTafsir}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenSurah(dailyAyah.surah.number, dailyAyah.verse.ayah)
                }
                className="tactile-btn inline-flex items-center gap-1.5 rounded-xl border border-transparent px-3 py-2 text-xs font-semibold text-[#0F5E47] dark:text-emerald-300 hover:bg-emerald-500/10 cursor-pointer"
              >
                <span>{copy.home.openSurah}</span>
                <ArrowRight className={`h-3.5 w-3.5 ${arrowDirClass}`} />
              </button>
            </div>
          </div>
        ) : (
          <div className="py-10 text-sm text-[#54605A] dark:text-[#98A69F]">
            {copy.home.loadingVerse}
          </div>
        )}
      </section>

      {bookmarks.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#141A17] dark:text-[#EDF2EF]">
            {copy.home.bookmarkedVerses}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {bookmarks.slice(0, 6).map((b) => {
              const matchedSurah = surahs.find((s) => s.number === b.surahNumber);
              return (
                <button
                  key={b.verseKey}
                  type="button"
                  onClick={() => onOpenSurah(b.surahNumber, b.ayah)}
                  className="tactile-btn text-start rounded-xl border border-cyan-600/25 dark:border-cyan-500/25 bg-gradient-to-br from-cyan-50/50 to-white dark:from-cyan-950/20 dark:to-[#101A16] p-5 hover:border-cyan-600 space-y-2.5 cursor-pointer"
                >
                  <p className="text-xs font-mono-tabular text-[#0E7490] dark:text-cyan-300 font-semibold">
                    {matchedSurah ? surahTitle(matchedSurah) : b.surahName} · {b.verseKey}
                  </p>
                  <p dir="rtl" lang="ar" className="font-quran text-xl text-right text-[#141A17] dark:text-[#EDF2EF] line-clamp-1">
                    {b.arabic}
                  </p>
                  {lang !== 'ar' && (
                    <p className="text-xs text-[#54605A] dark:text-[#B4C0BA] line-clamp-2">
                      {b.translation}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#141A17] dark:text-[#EDF2EF]">
              {copy.home.directoryTitle}
            </h2>
            <p className="text-xs text-[#54605A] dark:text-[#98A69F]">
              {copy.home.directorySub}
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#78837C]" />
            <input
              type="search"
              value={surahFilter}
              onChange={(e) => setSurahFilter(e.target.value)}
              placeholder={copy.home.filterPlaceholder}
              aria-label={copy.home.filterPlaceholder}
              className="w-full rounded-xl border border-[#D4CFC2] dark:border-[#24352F] bg-white dark:bg-[#101A16] ps-9 pe-3 py-2 text-sm text-[#141A17] dark:text-[#EDF2EF] placeholder:text-[#78837C] focus:outline-none focus:border-[#0F4C3A]"
            />
          </div>
        </div>

        {!surahFilter.trim() && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {FEATURED_SURAHS.map((feat) => {
              const found = surahs.find((s) => s.number === feat.number);
              if (!found) return null;
              return (
                <button
                  key={feat.number}
                  type="button"
                  onClick={() => onOpenSurah(found.number)}
                  className={`tactile-btn text-start rounded-xl border p-4 cursor-pointer shadow-xs ${feat.tint}`}
                >
                  <p className={`text-xs font-mono-tabular font-semibold ${feat.numColor}`}>
                    {found.number}. {revelationLabel(found.revelation_place)}
                  </p>
                  <p className="mt-1 font-semibold text-sm text-[#141A17] dark:text-[#EDF2EF]">
                    {surahTitle(found)}
                  </p>
                  <p className="text-xs text-[#54605A] dark:text-[#98A69F] truncate">
                    {copy.home.featuredFocus[feat.number] || ''}
                  </p>
                </button>
              );
            })}
          </div>
        )}

        {loadingSurahs ? (
          <div className="py-12 text-center text-sm text-[#54605A] dark:text-[#98A69F]">
            {copy.home.loadingSurahs}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredSurahs.map((surah, idx) => {
              const badgePalette = [
                'bg-emerald-600/12 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
                'bg-cyan-600/12 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-300',
                'bg-amber-600/15 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
                'bg-indigo-600/12 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300',
              ];
              const badgeStyle = badgePalette[idx % badgePalette.length];
              return (
                <button
                  key={surah.number}
                  type="button"
                  onClick={() => onOpenSurah(surah.number)}
                  className="tactile-btn flex items-center justify-between gap-4 rounded-xl border border-[#DFDBD0] dark:border-[#1D2B25] bg-white dark:bg-[#101A16] px-5 py-4 text-start hover:border-emerald-600/60 cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono-tabular text-xs font-semibold ${badgeStyle}`}
                    >
                      {surah.number}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#141A17] dark:text-[#EDF2EF] truncate">
                        {surahTitle(surah)}
                      </p>
                      <p className="text-xs text-[#54605A] dark:text-[#98A69F] truncate">
                        {lang === 'ar' ? revelationLabel(surah.revelation_place) : surah.name_translation} · {surah.verses_count} {copy.home.ayahsUnit}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
