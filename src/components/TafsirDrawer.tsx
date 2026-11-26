import { useEffect, useState } from 'react';
import { BookOpen, Loader2, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { fetchTafsirAyah } from '../services/api';
import { TAFSIR_OPTIONS, TafsirAyahData, TafsirKey } from '../types/quran';

interface TafsirDrawerProps {
  target: {
    surahNumber: number;
    surahName: string;
    ayahNumber: number;
    verseKey: string;
    arabic: string;
    translation: string;
  } | null;
  onClose: () => void;
}

export default function TafsirDrawer({ target, onClose }: TafsirDrawerProps) {
  const { lang, copy, localizeTafsirOption } = useI18n();
  const [tafsirKey, setTafsirKey] = useState<TafsirKey>(
    lang === 'ar' ? 'muyassar' : 'ibn_kathir'
  );
  const [data, setData] = useState<TafsirAyahData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTafsirKey(lang === 'ar' ? 'muyassar' : 'ibn_kathir');
  }, [lang]);

  useEffect(() => {
    if (!target) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchTafsirAyah(tafsirKey, target.surahNumber, target.ayahNumber)
      .then((res) => {
        if (!cancelled) {
          setData(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load Tafsir commentary.');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [target, tafsirKey]);

  if (!target) return null;

  const activeMeta = TAFSIR_OPTIONS.find((opt) => opt.key === tafsirKey);
  const activeLocalized = activeMeta
    ? localizeTafsirOption(activeMeta.key, activeMeta.label, activeMeta.author)
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={`${copy.tafsir.kickerPrefix} ${target.verseKey}`}
    >
      <div className="flex-1" onClick={onClose} />
      <aside className="relative flex h-full w-full max-w-2xl flex-col bg-[#FAF9F6] dark:bg-[#0E1714] border-s border-emerald-700/25 dark:border-emerald-500/25 shadow-2xl">
        <div className="h-1 w-full bg-gradient-to-r from-[#0F5E47] via-[#0E7490] via-[#D99B26] to-[#BE123C]" />
        <div className="flex items-center justify-between gap-4 border-b border-[#E5E2DA] dark:border-[#1E2B26] bg-gradient-to-r from-[#EEF7F3] via-white to-[#EFF7FA] dark:from-[#10211B] dark:via-[#0E1714] dark:to-[#101E24] px-6 py-4">
          <div className="min-w-0">
            <p className="text-xs font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-400">
              {copy.tafsir.kickerPrefix} · {target.surahName} · {target.verseKey}
            </p>
            <h2 className="font-display text-lg font-semibold text-[#171B19] dark:text-[#EDF2EF] truncate">
              {activeLocalized?.label}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Tafsir inspector"
            className="rounded-lg border border-[#DCE5E0] dark:border-[#24352F] bg-white dark:bg-[#14201C] p-2 text-[#5C6660] dark:text-[#98A69F] hover:border-rose-500/50 hover:text-rose-700 dark:hover:text-rose-300 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-[#E5E2DA] dark:border-[#1E2B26] px-6 py-3 bg-[#F3F1EC]/85 dark:bg-[#121C19]/85">
          <div className="flex flex-wrap gap-1.5">
            {TAFSIR_OPTIONS.map((option) => {
              const selected = option.key === tafsirKey;
              const optLoc = localizeTafsirOption(option.key, option.label, option.author);
              return (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setTafsirKey(option.key)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selected
                      ? 'bg-gradient-to-r from-[#0F5E47] to-[#0E7490] text-white shadow-sm'
                      : 'bg-white dark:bg-[#182420] text-[#5C6660] dark:text-[#98A69F] border border-[#E5E2DA] dark:border-[#24352F] hover:border-emerald-600/40 hover:text-[#171B19] dark:hover:text-white'
                  }`}
                >
                  {optLoc.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          <div className="rounded-xl border border-emerald-600/25 dark:border-emerald-500/25 bg-gradient-to-br from-[#F4FAF7] via-white to-[#F2F8FB] dark:from-[#12221C] dark:via-[#121C19] dark:to-[#111E22] p-5 space-y-3">
            <p
              dir="rtl"
              lang="ar"
              className="font-quran text-2xl sm:text-3xl text-right text-[#171B19] dark:text-[#EDF2EF]"
            >
              {target.arabic}
            </p>
            {lang !== 'ar' && target.translation && (
              <p dir="ltr" className="text-sm leading-relaxed text-[#46524C] dark:text-[#B4C0BA] text-left">
                {target.translation}
              </p>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16 text-sm text-[#5C6660] dark:text-[#98A69F] gap-2.5">
              <Loader2 className="h-4 w-4 animate-spin text-emerald-700 dark:text-emerald-400" />
              <span>{copy.tafsir.loading}</span>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-amber-300/60 dark:border-amber-700/50 bg-amber-50/70 dark:bg-amber-950/30 p-5 text-sm text-amber-900 dark:text-amber-200">
              {error}
            </div>
          ) : data ? (
            <article className="space-y-4">
              <div className="flex items-center gap-2 text-xs text-[#5C6660] dark:text-[#98A69F]">
                <BookOpen className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>
                  {localizeTafsirOption(data.tafsir.key, data.tafsir.name, data.tafsir.author).author}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {localizeTafsirOption(data.tafsir.key, data.tafsir.name, data.tafsir.author).label}
                </span>
              </div>
              <div
                dir={activeMeta?.dir || 'ltr'}
                className={`whitespace-pre-line text-[15px] leading-[1.8] text-[#1F2622] dark:text-[#DCE4DF] ${
                  activeMeta?.dir === 'rtl' ? 'font-quran text-xl leading-[2.1] text-right' : 'text-left'
                }`}
              >
                {data.tafsir.text}
              </div>
            </article>
          ) : null}
        </div>
      </aside>
    </div>
  );
}
