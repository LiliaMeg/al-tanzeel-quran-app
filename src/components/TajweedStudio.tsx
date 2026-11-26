import { useState } from 'react';
import { ArrowRight, CheckCircle2, Play, RefreshCw, Sparkles, XCircle } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { fetchAyahAudio } from '../services/api';
import { ActiveAudioTrack, SurahSummary } from '../types/quran';
import {
  renderTajweedMarkup,
  TAJWEED_GUIDE_RULES,
  TAJWEED_LEGEND,
  TajweedCategory,
} from '../utils/tajweed';

interface TajweedStudioProps {
  surahs: SurahSummary[];
  selectedReciterId: number;
  onPlayTrack: (track: ActiveAudioTrack) => void;
  onOpenSurah: (surahNumber: number, ayahNumber?: number) => void;
}

interface TajweedQuizItem {
  id: string;
  surahNumber: number;
  ayahNumber: number;
  surahName: string;
  surahArabic: string;
  verseKey: string;
  markup: string;
  targetCategory: TajweedCategory;
}

const TAJWEED_QUIZ_BANK: TajweedQuizItem[] = [
  {
    id: 'q1',
    surahNumber: 114,
    ayahNumber: 1,
    surahName: 'An-Nas',
    surahArabic: 'الناس',
    verseKey: '114:1',
    markup: 'بِرَبِّ <rule class=ham_wasl>ٱ</rule><rule class=laam_shamsiyah>ل</rule><rule class=ghunnah>نَّ</rule>اسِ',
    targetCategory: 'ghunnah',
  },
  {
    id: 'q2',
    surahNumber: 112,
    ayahNumber: 1,
    surahName: 'Al-Ikhlas',
    surahArabic: 'الإخلاص',
    verseKey: '112:1',
    markup: 'قُلْ هُوَ <rule class=ham_wasl>ٱ</rule>للَّهُ أَحَ<rule class=qalaqah>دٌ</rule>',
    targetCategory: 'qalqalah',
  },
  {
    id: 'q3',
    surahNumber: 113,
    ayahNumber: 2,
    surahName: 'Al-Falaq',
    surahArabic: 'الفلق',
    verseKey: '113:2',
    markup: 'مِ<rule class=ikhafa>ن شَ</rule>رِّ مَا خَلَقَ',
    targetCategory: 'ikhfa',
  },
  {
    id: 'q4',
    surahNumber: 104,
    ayahNumber: 4,
    surahName: 'Al-Humazah',
    surahArabic: 'الهمزة',
    verseKey: '104:4',
    markup: 'كَلَّا لَيُ<rule class=iqlab>نۢبَ</rule>ذَنَّ فِى <rule class=ham_wasl>ٱ</rule>لْحُطَمَةِ',
    targetCategory: 'iqlab',
  },
  {
    id: 'q5',
    surahNumber: 1,
    ayahNumber: 7,
    surahName: 'Al-Fatihah',
    surahArabic: 'الفاتحة',
    verseKey: '1:7',
    markup: 'وَلَا <rule class=ham_wasl>ٱ</rule><rule class=laam_shamsiyah>ل</rule>ضَّ<rule class=madda_necessary>آ</rule>لِّ<rule class=madda_permissible>ي</rule>نَ',
    targetCategory: 'madd',
  },
  {
    id: 'q6',
    surahNumber: 97,
    ayahNumber: 3,
    surahName: 'Al-Qadr',
    surahArabic: 'القدر',
    verseKey: '97:3',
    markup: 'لَيْلَةُ <rule class=ham_wasl>ٱ</rule>لْقَ<rule class=qalaqah>دْ</rule>رِ خَيْرٌ <rule class=idgham_ghunnah>مِّ</rule>نْ أَلْفِ شَهْرٍ',
    targetCategory: 'idgham',
  },
];

const RULE_REF_LOCALIZED: Record<TajweedCategory, { ar: string; en: string }> = {
  ghunnah: { ar: 'سورة الناس · 114:1', en: 'An-Nas · 114:1' },
  qalqalah: { ar: 'سورة الإخلاص · 112:1–2', en: 'Al-Ikhlas · 112:1–2' },
  ikhfa: { ar: 'سورة الفلق · 113:2–3', en: 'Al-Falaq · 113:2–3' },
  idgham: {
    ar: 'سورة الإخلاص · 112:4 / سورة القدر · 97:3',
    en: 'Al-Ikhlas · 112:4 / Al-Qadr · 97:3',
  },
  iqlab: { ar: 'سورة الهمزة · 104:4', en: 'Al-Humazah · 104:4' },
  madd: { ar: 'سورة الفاتحة · 1:7', en: 'Al-Fatihah · 1:7' },
  silent: { ar: 'سورة الفاتحة · 1:1', en: 'Al-Fatihah · 1:1' },
};

export default function TajweedStudio({
  surahs,
  selectedReciterId,
  onPlayTrack,
  onOpenSurah,
}: TajweedStudioProps) {
  const { lang, isRtl, copy, surahTitle, localizeReciterName } = useI18n();
  const [selectedCategory, setSelectedCategory] = useState<TajweedCategory | 'all'>('all');
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<TajweedCategory | null>(null);
  const [score, setScore] = useState({ answered: 0, correct: 0 });

  const visibleRules =
    selectedCategory === 'all'
      ? TAJWEED_GUIDE_RULES
      : TAJWEED_GUIDE_RULES.filter((r) => r.category === selectedCategory);

  const currentQuiz = TAJWEED_QUIZ_BANK[quizIndex % TAJWEED_QUIZ_BANK.length];
  const arrowDirClass = isRtl ? 'rotate-180' : '';

  const resolveSurahLabel = (surahNum: number, fallback: string) => {
    const matched = surahs.find((s) => s.number === surahNum);
    return matched ? surahTitle(matched) : fallback;
  };

  const handleListen = async (
    surahNumber: number,
    ayahNumber: number,
    fallbackSurahName: string
  ) => {
    try {
      const audio = await fetchAyahAudio(surahNumber, ayahNumber);
      const reciter =
        audio.reciters.find((r) => r.id === selectedReciterId) || audio.reciters[0];
      if (!reciter) return;
      onPlayTrack({
        verseKey: `${surahNumber}:${ayahNumber}`,
        surahNumber,
        surahName: resolveSurahLabel(surahNumber, fallbackSurahName),
        ayahNumber,
        audioUrl: reciter.audio_url,
        reciterName: localizeReciterName(reciter.name),
      });
    } catch {
      // ignore audio fetch errors gracefully
    }
  };

  const handleNextQuiz = () => {
    setSelectedAnswer(null);
    setQuizIndex((idx) => (idx + 1) % TAJWEED_QUIZ_BANK.length);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-8">
      <section className="rounded-2xl border border-rose-600/25 dark:border-rose-500/20 bg-gradient-to-br from-white via-[#FBF8F1] to-rose-50/55 dark:from-[#121C19] dark:via-[#101A1B] dark:to-[#1E1419] p-6 sm:p-8 space-y-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-mono-tabular font-semibold text-rose-700 dark:text-rose-300">
              {copy.tajweedStudio.kicker}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#141B18] dark:text-[#EDF4F2]">
              {copy.tajweedStudio.title}
            </h1>
            <p className="text-sm text-[#4B5751] dark:text-[#B4C0BA] max-w-2xl leading-relaxed">
              {copy.tajweedStudio.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Sparkles className="h-4 w-4 text-amber-600 dark:text-amber-300" />
            <span className="text-xs font-medium text-[#54605A] dark:text-[#98A69F]">
              {copy.tajweedStudio.syncedBadge}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`tactile-btn rounded-lg px-3 py-1.5 text-xs font-semibold border cursor-pointer whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'border-[#0F5E47] bg-gradient-to-r from-[#0F5E47] to-[#0E7490] text-white shadow-xs'
                : 'border-[#DFDBD0] dark:border-[#24352F] bg-white dark:bg-[#101A16] text-[#54605A] dark:text-[#98A69F]'
            }`}
          >
            {copy.tajweedStudio.allFamilies}
          </button>

          {TAJWEED_LEGEND.map((item) => {
            const active = selectedCategory === item.category;
            return (
              <button
                key={item.category}
                type="button"
                onClick={() => setSelectedCategory(item.category)}
                className={`tactile-btn inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold border cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? item.activeBtnClass
                    : 'border-[#DFDBD0] dark:border-[#24352F] bg-white dark:bg-[#101A16] text-[#141B18] dark:text-[#EDF4F2] hover:border-emerald-600/50'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-2.5 w-2.5 rounded-full ${active ? 'bg-white' : item.swatchClass}`}
                />
                <span>{copy.tajweedStudio.legendNames[item.category]}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {visibleRules.map((rule) => {
          const localizedRule = copy.tajweedStudio.rules[rule.category];
          return (
            <article
              key={rule.category}
              className={`rounded-2xl border p-6 space-y-4 shadow-xs ${rule.cardTint}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-black/5 dark:border-white/10 pb-3.5">
                <div className="min-w-0 flex-1">
                  <p className={`text-xs font-mono-tabular font-semibold break-words ${rule.badgeColor}`}>
                    {localizedRule.timing} · {localizedRule.letters}
                  </p>
                  <h2 className="font-display text-xl font-semibold text-[#141B18] dark:text-[#EDF4F2] mt-1 break-words">
                    {localizedRule.title}
                  </h2>
                </div>
                <span
                  dir="rtl"
                  lang="ar"
                  className={`font-quran text-lg sm:text-xl font-semibold max-w-full break-words ${rule.badgeColor}`}
                >
                  {lang === 'ar'
                    ? copy.tajweedStudio.legendNames[rule.category]
                    : rule.arabicTitle}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-[#39423D] dark:text-[#C8D3CD]">
                {localizedRule.description}
              </p>
              <p className="text-xs leading-relaxed text-[#54605A] dark:text-[#98A69F]">
                <strong className="text-[#141B18] dark:text-[#EDF4F2]">
                  {copy.tajweedStudio.applicationLabel}
                </strong>
                {localizedRule.howToApply}
              </p>

              <div className="rounded-xl border border-[#DFDBD0] dark:border-[#24352F] bg-white/90 dark:bg-[#0D1614] p-4 space-y-3">
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-quran text-2xl sm:text-3xl text-right leading-[2.1] text-[#141B18] dark:text-[#EDF2EF]"
                >
                  {renderTajweedMarkup(rule.exampleMarkup, `guide-${rule.category}`)}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#EFECE3] dark:border-[#1D2B25]">
                  <span className="text-xs font-mono-tabular text-[#54605A] dark:text-[#98A69F]">
                    {RULE_REF_LOCALIZED[rule.category]?.[lang] || rule.exampleRef}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleListen(
                          rule.surahNumber,
                          rule.ayahNumber,
                          rule.exampleRef.split('·')[0].trim()
                        )
                      }
                      className="tactile-btn inline-flex items-center gap-1.5 rounded-lg bg-[#0F5E47] hover:bg-[#0B4635] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Play className="h-3 w-3" />
                      <span>{copy.tajweedStudio.listen}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenSurah(rule.surahNumber, rule.ayahNumber)}
                      className="tactile-btn inline-flex items-center gap-1 rounded-lg border border-[#D4CFC2] dark:border-[#24352F] px-3 py-1.5 text-xs font-semibold text-[#141B18] dark:text-[#EDF4F2] hover:border-emerald-600 cursor-pointer"
                    >
                      <span>{copy.tajweedStudio.openSurah}</span>
                      <ArrowRight className={`h-3 w-3 ${arrowDirClass}`} />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <section className="rounded-2xl border border-indigo-600/25 dark:border-indigo-500/25 bg-gradient-to-br from-indigo-50/55 via-white to-amber-50/45 dark:from-[#121722] dark:via-[#101A16] dark:to-[#181912] p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DFDBD0] dark:border-[#1D2B25] pb-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#141B18] dark:text-[#EDF4F2]">
              {copy.tajweedStudio.quizTitle}
            </h2>
            <p className="text-xs text-[#54605A] dark:text-[#98A69F] mt-0.5">
              {copy.tajweedStudio.scoreLabel}{' '}
              <strong className="font-mono-tabular text-indigo-700 dark:text-indigo-300">
                {score.correct}/{score.answered}
              </strong>{' '}
              ·{' '}
              {copy.tajweedStudio.questionOf
                .replace('{n}', String((quizIndex % TAJWEED_QUIZ_BANK.length) + 1))
                .replace('{total}', String(TAJWEED_QUIZ_BANK.length))}
            </p>
          </div>
          <button
            type="button"
            onClick={handleNextQuiz}
            className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:opacity-95 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{copy.tajweedStudio.nextExample}</span>
          </button>
        </div>

        <div className="space-y-4">
          <p className="text-sm font-medium text-[#39423D] dark:text-[#C8D3CD]">
            {copy.tajweedStudio.quizPrompts[currentQuiz.id]}{' '}
            <span className="font-mono-tabular text-xs text-[#54605A] dark:text-[#98A69F]">
              ({lang === 'ar' ? currentQuiz.surahArabic : currentQuiz.surahName} {currentQuiz.verseKey})
            </span>
          </p>

          <div className="rounded-xl border border-[#DFDBD0] dark:border-[#24352F] bg-white dark:bg-[#0D1614] p-6 text-center">
            <p
              dir="rtl"
              lang="ar"
              className="font-quran text-3xl sm:text-4xl leading-[2.2] text-[#141B18] dark:text-[#EDF4F2]"
            >
              {renderTajweedMarkup(currentQuiz.markup, `quiz-${currentQuiz.id}`)}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {TAJWEED_LEGEND.filter((l) => l.category !== 'silent').map((opt) => {
              const isChosen = selectedAnswer === opt.category;
              const isCorrect = opt.category === currentQuiz.targetCategory;
              const revealed = selectedAnswer !== null;

              let btnStyle =
                'border-[#DFDBD0] dark:border-[#24352F] bg-white dark:bg-[#101A16] text-[#141B18] dark:text-[#EDF4F2] hover:border-indigo-500';
              if (revealed && isCorrect) {
                btnStyle =
                  'border-emerald-600 bg-emerald-600/15 text-emerald-900 dark:text-emerald-200';
              } else if (revealed && isChosen && !isCorrect) {
                btnStyle =
                  'border-rose-600 bg-rose-600/15 text-rose-900 dark:text-rose-200';
              }

              return (
                <button
                  key={opt.category}
                  type="button"
                  disabled={revealed}
                  onClick={() => {
                    setSelectedAnswer(opt.category);
                    setScore((prev) => ({
                      answered: prev.answered + 1,
                      correct: prev.correct + (opt.category === currentQuiz.targetCategory ? 1 : 0),
                    }));
                  }}
                  className={`tactile-btn flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold cursor-pointer disabled:cursor-default ${btnStyle}`}
                >
                  <span>{copy.tajweedStudio.legendNames[opt.category]}</span>
                  {revealed && isCorrect && (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  )}
                  {revealed && isChosen && !isCorrect && (
                    <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
