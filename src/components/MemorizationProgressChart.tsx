import { useMemo, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useI18n } from '../i18n/I18nContext';
import { HifzRecord } from '../types/quran';

interface MemorizationProgressChartProps {
  hifzRecords: Record<string, HifzRecord>;
  isSignedIn: boolean;
}

interface DayPoint {
  dateKey: string;
  shortLabel: string;
  fullLabel: string;
  dailyCount: number;
  cumulativeCount: number;
}

type ChartViewMode = 'cumulative' | 'daily';

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function MemorizationProgressChart({
  hifzRecords,
  isSignedIn,
}: MemorizationProgressChartProps) {
  const { lang, copy } = useI18n();
  const [chartMode, setChartMode] = useState<ChartViewMode>('cumulative');

  const { series, totalMemorized, last30DaysCount, todayCount } = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const windowStart = new Date(todayStart);
    windowStart.setDate(todayStart.getDate() - 29);
    const windowStartMs = windowStart.getTime();

    const shortFormatter = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
      month: 'short',
      day: 'numeric',
    });
    const fullFormatter = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });

    const dailyBuckets: Record<string, number> = {};
    let preWindowMastered = 0;
    let totalMastered = 0;

    for (const record of Object.values(hifzRecords)) {
      if (record.status !== 'mastered') continue;
      totalMastered += 1;
      const ts = Number(record.updatedAt) || Date.now();
      if (ts < windowStartMs) {
        preWindowMastered += 1;
      } else {
        const key = toLocalDateKey(new Date(ts));
        dailyBuckets[key] = (dailyBuckets[key] ?? 0) + 1;
      }
    }

    let running = preWindowMastered;
    let windowSum = 0;
    const points: DayPoint[] = [];

    for (let offset = 0; offset < 30; offset++) {
      const day = new Date(windowStart);
      day.setDate(windowStart.getDate() + offset);
      const dateKey = toLocalDateKey(day);
      const dailyCount = dailyBuckets[dateKey] ?? 0;
      running += dailyCount;
      windowSum += dailyCount;
      points.push({
        dateKey,
        shortLabel: shortFormatter.format(day),
        fullLabel: fullFormatter.format(day),
        dailyCount,
        cumulativeCount: running,
      });
    }

    const todayKey = toLocalDateKey(todayStart);
    return {
      series: points,
      totalMemorized: totalMastered,
      last30DaysCount: windowSum,
      todayCount: dailyBuckets[todayKey] ?? 0,
    };
  }, [hifzRecords, lang]);

  return (
    <section
      aria-label={copy.hifz.progressTitle}
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-5"
    >
      <div className="rounded-2xl border border-[#DFDBD0] dark:border-[#1E2B26] bg-gradient-to-br from-white via-[#FBF9F4] to-emerald-50/45 dark:from-[#101A16] dark:via-[#111D19] dark:to-[#0F1E20] p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F5E47] to-[#0E7490] text-white shadow-xs">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-semibold text-[#141B18] dark:text-[#EDF2EF]">
                {copy.hifz.progressTitle}
              </h2>
              <p className="text-xs sm:text-sm text-[#54605A] dark:text-[#98A69F] mt-0.5">
                {copy.hifz.progressSubtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="grid grid-cols-3 gap-2 flex-1 sm:flex-none">
              <div className="rounded-xl border border-[#E5E2DA] dark:border-[#24352F] bg-white/85 dark:bg-[#0D1613] px-3 py-2 text-center">
                <p className="text-[10px] font-medium text-[#54605A] dark:text-[#98A69F] truncate">
                  {copy.hifz.progressTotalLabel}
                </p>
                <p className="font-mono-tabular text-base sm:text-lg font-bold text-[#0F5E47] dark:text-emerald-300">
                  {totalMemorized}
                </p>
              </div>
              <div className="rounded-xl border border-[#E5E2DA] dark:border-[#24352F] bg-white/85 dark:bg-[#0D1613] px-3 py-2 text-center">
                <p className="text-[10px] font-medium text-[#54605A] dark:text-[#98A69F] truncate">
                  {copy.hifz.progressLast30Label}
                </p>
                <p className="font-mono-tabular text-base sm:text-lg font-bold text-[#0E7490] dark:text-cyan-300">
                  +{last30DaysCount}
                </p>
              </div>
              <div className="rounded-xl border border-[#E5E2DA] dark:border-[#24352F] bg-white/85 dark:bg-[#0D1613] px-3 py-2 text-center">
                <p className="text-[10px] font-medium text-[#54605A] dark:text-[#98A69F] truncate">
                  {copy.hifz.progressTodayLabel}
                </p>
                <p className="font-mono-tabular text-base sm:text-lg font-bold text-amber-700 dark:text-amber-300">
                  +{todayCount}
                </p>
              </div>
            </div>

            <div
              role="group"
              aria-label={copy.hifz.progressTitle}
              className="inline-flex items-center rounded-xl border border-[#D8D3C5] dark:border-[#24352F] bg-white dark:bg-[#0D1613] p-0.5 shrink-0"
            >
              <button
                type="button"
                onClick={() => setChartMode('cumulative')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  chartMode === 'cumulative'
                    ? 'bg-gradient-to-r from-[#0F5E47] to-[#0E7490] text-white shadow-xs'
                    : 'text-[#54605A] dark:text-[#98A69F] hover:text-[#141A17] dark:hover:text-white'
                }`}
              >
                {copy.hifz.progressModeCumulative}
              </button>
              <button
                type="button"
                onClick={() => setChartMode('daily')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  chartMode === 'daily'
                    ? 'bg-gradient-to-r from-[#0F5E47] to-[#0E7490] text-white shadow-xs'
                    : 'text-[#54605A] dark:text-[#98A69F] hover:text-[#141A17] dark:hover:text-white'
                }`}
              >
                {copy.hifz.progressModeDaily}
              </button>
            </div>
          </div>
        </div>

        <div dir="ltr" className="w-full min-w-0 h-[210px] sm:h-[230px]">
          <ResponsiveContainer width="100%" height="100%">
            {chartMode === 'cumulative' ? (
              <AreaChart
                data={series}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="hifzCumulativeGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0F5E47" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#0E7490" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.22)" vertical={false} />
                <XAxis
                  dataKey="shortLabel"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickLine={false}
                  axisLine={false}
                  interval={4}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, (dataMax: number) => Math.max(5, dataMax + 1)]}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null;
                    const point = payload[0].payload as DayPoint;
                    return (
                      <div
                        dir={lang === 'ar' ? 'rtl' : 'ltr'}
                        className="rounded-xl border border-[#DFDBD0] dark:border-[#24352F] bg-white/95 dark:bg-[#101A16]/95 px-3.5 py-2.5 shadow-md text-xs space-y-1"
                      >
                        <p className="font-semibold text-[#141B18] dark:text-[#EDF2EF]">
                          {point.fullLabel}
                        </p>
                        <p className="text-[#0F5E47] dark:text-emerald-300 font-medium">
                          {copy.hifz.progressTooltipCumulative}:{' '}
                          <strong className="font-mono-tabular">{point.cumulativeCount}</strong>{' '}
                          {copy.hifz.ayahsUnit}
                        </p>
                        <p className="text-[#0E7490] dark:text-cyan-300">
                          {copy.hifz.progressTooltipDaily}:{' '}
                          <strong className="font-mono-tabular">+{point.dailyCount}</strong>
                        </p>
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="cumulativeCount"
                  stroke="#0F5E47"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#hifzCumulativeGradient)"
                  activeDot={{ r: 5, fill: '#0E7490', stroke: '#ffffff', strokeWidth: 2 }}
                />
              </AreaChart>
            ) : (
              <BarChart
                data={series}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.22)" vertical={false} />
                <XAxis
                  dataKey="shortLabel"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickLine={false}
                  axisLine={false}
                  interval={4}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, (dataMax: number) => Math.max(5, dataMax + 1)]}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(15, 94, 71, 0.08)' }}
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null;
                    const point = payload[0].payload as DayPoint;
                    return (
                      <div
                        dir={lang === 'ar' ? 'rtl' : 'ltr'}
                        className="rounded-xl border border-[#DFDBD0] dark:border-[#24352F] bg-white/95 dark:bg-[#101A16]/95 px-3.5 py-2.5 shadow-md text-xs space-y-1"
                      >
                        <p className="font-semibold text-[#141B18] dark:text-[#EDF2EF]">
                          {point.fullLabel}
                        </p>
                        <p className="text-[#0E7490] dark:text-cyan-300 font-medium">
                          {copy.hifz.progressTooltipDaily}:{' '}
                          <strong className="font-mono-tabular">+{point.dailyCount}</strong>{' '}
                          {copy.hifz.ayahsUnit}
                        </p>
                        <p className="text-[#0F5E47] dark:text-emerald-300">
                          {copy.hifz.progressTooltipCumulative}:{' '}
                          <strong className="font-mono-tabular">{point.cumulativeCount}</strong>
                        </p>
                      </div>
                    );
                  }}
                />
                <Bar
                  dataKey="dailyCount"
                  fill="#0E7490"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={22}
                />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>

        {(totalMemorized === 0 || !isSignedIn) && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E2DA] dark:border-[#1E2B26] pt-3 text-xs text-[#54605A] dark:text-[#98A69F]">
            <span>{totalMemorized === 0 ? copy.hifz.progressEmptyHint : ''}</span>
            {!isSignedIn && <span>{copy.hifz.progressSignInNote}</span>}
          </div>
        )}
      </div>
    </section>
  );
}
