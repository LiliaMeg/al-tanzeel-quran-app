import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Compass,
  Loader2,
  MapPin,
  Search,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import {
  fetchIslamicEvents,
  fetchPrayerMethods,
  fetchPrayerTimes,
  fetchQibla,
  fetchTodayHijri,
  searchCities,
} from '../services/api';
import {
  GeocodeCity,
  HijriTodayData,
  IslamicEventsData,
  PrayerMethodOption,
  PrayerTimesData,
  QiblaData,
} from '../types/quran';

const CITY_PRESETS = [
  { name: 'Sidi Bel Abbès, DZ', lat: 35.1899, lng: -0.6309 },
  { name: 'Algiers, DZ', lat: 36.7538, lng: 3.0588 },
  { name: 'Oran, DZ', lat: 35.6991, lng: -0.6359 },
  { name: 'Constantine, DZ', lat: 36.365, lng: 6.6147 },
  { name: 'Makkah, SA', lat: 21.4225, lng: 39.8262 },
  { name: 'Madinah, SA', lat: 24.4672, lng: 39.6111 },
  { name: 'Cairo, EG', lat: 30.0444, lng: 31.2357 },
  { name: 'Istanbul, TR', lat: 41.0082, lng: 28.9784 },
  { name: 'London, UK', lat: 51.5074, lng: -0.1278 },
  { name: 'Paris, FR', lat: 48.8566, lng: 2.3522 },
  { name: 'New York, US', lat: 40.7128, lng: -74.006 },
  { name: 'Kuala Lumpur, MY', lat: 3.139, lng: 101.6869 },
];

const PRAYER_ROW_ACCENTS: Record<
  string,
  { text: string; dot: string; rowBg: string }
> = {
  imsak: {
    text: 'text-slate-700 dark:text-slate-300',
    dot: 'bg-slate-500',
    rowBg: 'hover:bg-slate-500/[0.04]',
  },
  fajr: {
    text: 'text-indigo-700 dark:text-indigo-300',
    dot: 'bg-indigo-600 dark:bg-indigo-400',
    rowBg: 'hover:bg-indigo-500/[0.05]',
  },
  sunrise: {
    text: 'text-amber-700 dark:text-amber-300',
    dot: 'bg-amber-500',
    rowBg: 'hover:bg-amber-500/[0.05]',
  },
  dhuhr: {
    text: 'text-orange-700 dark:text-amber-200',
    dot: 'bg-orange-500',
    rowBg: 'hover:bg-orange-500/[0.05]',
  },
  asr: {
    text: 'text-cyan-700 dark:text-cyan-300',
    dot: 'bg-cyan-600 dark:bg-cyan-400',
    rowBg: 'hover:bg-cyan-500/[0.05]',
  },
  maghrib: {
    text: 'text-rose-700 dark:text-rose-300',
    dot: 'bg-rose-600 dark:bg-rose-400',
    rowBg: 'hover:bg-rose-500/[0.05]',
  },
  isha: {
    text: 'text-emerald-700 dark:text-emerald-300',
    dot: 'bg-emerald-600 dark:bg-emerald-400',
    rowBg: 'hover:bg-emerald-500/[0.05]',
  },
};

function estimateHijriDaysFromToday(
  todayMonth: number,
  todayDay: number,
  eventMonth: number,
  eventDay: number
): { isThisYear: boolean; approxDays: number } {
  const todayLinear = (todayMonth - 1) * 29.53 + todayDay;
  const eventLinear = (eventMonth - 1) * 29.53 + eventDay;
  if (eventLinear >= todayLinear) {
    return {
      isThisYear: true,
      approxDays: Math.round(eventLinear - todayLinear),
    };
  }
  return {
    isThisYear: false,
    approxDays: Math.round(354.36 - todayLinear + eventLinear),
  };
}

export default function PrayerQiblaStudio() {
  const {
    lang,
    copy,
    prayerName,
    prayerMethodName,
    formatTimezone,
    hijriMonthName,
    localizeEvent,
    cityDisplayName,
    localizeCompassBearing,
  } = useI18n();

  const [coords, setCoords] = useState<{ lat: number; lng: number; label: string }>({
    lat: 35.1899,
    lng: -0.6309,
    label: 'Sidi Bel Abbès, DZ',
  });
  const [cityQuery, setCityQuery] = useState('');
  const [cityResults, setCityResults] = useState<GeocodeCity[]>([]);
  const [searchingCity, setSearchingCity] = useState(false);

  const [method, setMethod] = useState('MuslimWorldLeague');
  const [madhab, setMadhab] = useState<'Shafi' | 'Hanafi'>('Shafi');

  const [methodsList, setMethodsList] = useState<PrayerMethodOption[]>([]);
  const [prayerData, setPrayerData] = useState<PrayerTimesData | null>(null);
  const [qiblaData, setQiblaData] = useState<QiblaData | null>(null);
  const [todayHijri, setTodayHijri] = useState<HijriTodayData | null>(null);
  const [eventsData, setEventsData] = useState<IslamicEventsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFoundTerm, setNotFoundTerm] = useState<string | null>(null);

  useEffect(() => {
    fetchPrayerMethods().then(setMethodsList).catch(() => null);
    fetchTodayHijri().then(setTodayHijri).catch(() => null);
    fetchIslamicEvents().then(setEventsData).catch(() => null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    Promise.all([
      fetchPrayerTimes(coords.lat, coords.lng, method, madhab),
      fetchQibla(coords.lat, coords.lng),
    ])
      .then(([pRes, qRes]) => {
        if (!cancelled) {
          setPrayerData(pRes);
          setQiblaData(qRes);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [coords, method, madhab]);

  const handleCitySearch = async (e: FormEvent) => {
    e.preventDefault();
    if (cityQuery.trim().length < 2) return;
    setSearchingCity(true);
    try {
      const results = await searchCities(cityQuery, lang);
      setCityResults(results);
      if (results.length === 0) {
        setNotFoundTerm(cityQuery);
      } else {
        setNotFoundTerm(null);
      }
    } finally {
      setSearchingCity(false);
    }
  };

  const sortedEvents = useMemo(() => {
    if (!eventsData) return [];
    const hijriDateStr = todayHijri?.hijri.date || eventsData.current_hijri_date.hijri.date;
    const parts = hijriDateStr.split('-').map(Number);
    const currentYear = parts[0] || 1448;
    const currentMonth = parts[1] || 6;
    const currentDay = parts[2] || 15;

    return eventsData.events
      .map((ev) => {
        const timing = estimateHijriDaysFromToday(
          currentMonth,
          currentDay,
          ev.month,
          ev.day
        );
        const eventYear = timing.isThisYear ? currentYear : currentYear + 1;
        const localized = localizeEvent(ev);
        return {
          ...ev,
          displayName: localized.name,
          displayDescription: localized.description,
          eventYear,
          monthName: hijriMonthName(ev.month),
          isUpcomingThisYear: timing.isThisYear,
          approxDays: timing.approxDays,
        };
      })
      .sort((a, b) => a.approxDays - b.approxDays);
  }, [eventsData, todayHijri, localizeEvent, hijriMonthName]);

  const prayerRows = prayerData
    ? [
        { key: 'imsak', name: prayerName('imsak'), time: prayerData.prayer_times.imsak },
        { key: 'fajr', name: prayerName('fajr'), time: prayerData.prayer_times.fajr },
        { key: 'sunrise', name: prayerName('sunrise'), time: prayerData.prayer_times.sunrise },
        { key: 'dhuhr', name: prayerName('dhuhr'), time: prayerData.prayer_times.dhuhr },
        { key: 'asr', name: prayerName('asr'), time: prayerData.prayer_times.asr },
        { key: 'maghrib', name: prayerName('maghrib'), time: prayerData.prayer_times.maghrib },
        { key: 'isha', name: prayerName('isha'), time: prayerData.prayer_times.isha },
      ]
    : [];

  const coordsLabelDisplay = cityDisplayName(coords.label);

  const hijriYearSuffix = lang === 'ar' ? 'هـ' : 'AH';
  const dayUnit = lang === 'ar' ? 'ي' : 'd';

  const todayHijriDisplay = useMemo(() => {
    const h = todayHijri?.hijri || eventsData?.current_hijri_date.hijri;
    if (!h) return '';
    const parts = h.date.split('-').map(Number);
    if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
      return `${parts[2]} ${hijriMonthName(parts[1])} ${parts[0]} ${hijriYearSuffix}`;
    }
    return h.formatted;
  }, [todayHijri, eventsData, hijriMonthName, hijriYearSuffix]);

  const compassTicks = Array.from({ length: 24 }, (_, i) => i * 15);
  const nextEvent = sortedEvents[0];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-8">
      <section className="rounded-2xl border border-emerald-700/25 dark:border-emerald-500/25 bg-gradient-to-br from-[#F2FAF6] via-white to-[#EEF7FA] dark:from-[#0E2019] dark:via-[#101A16] dark:to-[#0E1B1F] p-6 space-y-5 shadow-xs overflow-hidden">
        <div className="border-b border-[#DCE8E2] dark:border-[#1D2B25] pb-5">
          <p className="text-xs font-mono-tabular text-[#0F5E47] dark:text-emerald-400 font-semibold break-words">
            {coordsLabelDisplay} ({coords.lat}, {coords.lng})
            {prayerData?.timezone ? ` · ${formatTimezone(prayerData.timezone)}` : ''}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#141B18] dark:text-[#EDF4F2] mt-1">
            {copy.prayer.title}
          </h1>
        </div>

        <form onSubmit={handleCitySearch} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#78837C]" />
            <input
              type="search"
              value={cityQuery}
              onChange={(e) => setCityQuery(e.target.value)}
              placeholder={copy.prayer.searchPlaceholder}
              aria-label={copy.prayer.searchPlaceholder}
              className="w-full rounded-xl border border-[#D4CFC2] dark:border-[#24352F] bg-[#FBF8F1] dark:bg-[#0B1416] ps-9 pe-3 py-2 text-sm text-[#141B18] dark:text-[#EDF4F2]"
            />
          </div>
          <button
            type="submit"
            disabled={searchingCity}
            className="tactile-btn rounded-xl border border-[#0F5E47] bg-[#0F5E47] hover:bg-[#0B4635] px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
          >
            {searchingCity ? copy.prayer.searching : copy.prayer.setCity}
          </button>
        </form>

        {cityResults.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {cityResults.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setCoords({
                    lat: Number(c.latitude.toFixed(4)),
                    lng: Number(c.longitude.toFixed(4)),
                    label: `${c.name}${c.country ? `, ${c.country}` : ''}`,
                  });
                  setCityResults([]);
                }}
                className="tactile-btn rounded-lg border border-cyan-700/40 bg-cyan-50 dark:bg-cyan-950/40 px-3 py-1.5 text-xs font-medium text-cyan-900 dark:text-cyan-200 hover:bg-cyan-100 cursor-pointer"
              >
                {c.name}
                {c.admin1 ? `, ${c.admin1}` : ''}
                {c.country ? ` (${c.country})` : ''}
              </button>
            ))}
          </div>
        )}

        {notFoundTerm && (
          <p className="text-xs text-amber-800 dark:text-amber-300">
            {copy.prayer.noCityFound} &quot;{notFoundTerm}&quot;.
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#54605A] dark:text-[#98A69F] me-1">
            {copy.prayer.quickCities}
          </span>
          {CITY_PRESETS.map((city) => {
            const active = coords.label === city.name;
            return (
              <button
                key={city.name}
                type="button"
                onClick={() =>
                  setCoords({ lat: city.lat, lng: city.lng, label: city.name })
                }
                className={`tactile-btn rounded-lg px-2.5 py-1 text-xs font-medium border cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#0F5E47] bg-gradient-to-r from-[#0F5E47] to-[#0E7490] text-white shadow-xs'
                    : 'border-[#DFDBD0] dark:border-[#24352F] bg-[#FBF8F1] dark:bg-[#0E181A] text-[#54605A] dark:text-[#98A69F] hover:border-teal-600/50 hover:text-[#141B18] dark:hover:text-white'
                }`}
              >
                {cityDisplayName(city.name)}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <label className="flex flex-wrap sm:flex-nowrap items-center gap-2 text-xs text-[#54605A] dark:text-[#98A69F] w-full sm:w-auto max-w-full min-w-0">
            <span className="shrink-0">{copy.prayer.calcMethod}</span>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="min-w-0 w-full sm:w-auto max-w-full truncate rounded-lg border border-[#D4CFC2] dark:border-[#24352F] bg-[#FBF8F1] dark:bg-[#0B1416] px-2.5 py-1.5 text-xs font-medium text-[#141B18] dark:text-[#EDF4F2]"
            >
              {methodsList.length > 0 ? (
                methodsList.map((m) => (
                  <option key={m.key} value={m.key}>
                    {prayerMethodName(m.key, m.name)}
                  </option>
                ))
              ) : (
                <option value="MuslimWorldLeague">
                  {prayerMethodName('MuslimWorldLeague', 'Muslim World League')}
                </option>
              )}
            </select>
          </label>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EFECE3] dark:bg-[#16231E] p-1 max-w-full">
            {(['Shafi', 'Hanafi'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMadhab(m)}
                className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
                  madhab === m
                    ? 'bg-white dark:bg-[#101A16] text-[#0F5E47] dark:text-emerald-300 shadow-xs'
                    : 'text-[#54605A] dark:text-[#98A69F]'
                }`}
              >
                {m === 'Shafi' ? copy.prayer.shafi : copy.prayer.hanafi} {copy.prayer.asrLabel}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-7 rounded-2xl border border-emerald-700/25 dark:border-emerald-500/20 bg-white dark:bg-[#101A16] overflow-hidden shadow-xs">
          <div className="px-6 py-5 border-b border-[#DFDBD0] dark:border-[#1D2B25] flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-emerald-600/12 via-cyan-600/8 to-amber-500/10">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#141B18] dark:text-[#EDF4F2]">
                {copy.prayer.dailySchedule}
              </h2>
              <p className="text-xs text-[#54605A] dark:text-[#98A69F]">
                {prayerData
                  ? `${prayerData.date} · ${prayerMethodName(prayerData.calculation_method)}`
                  : copy.prayer.loadingTimes}
              </p>
            </div>
            {prayerData?.current_status?.next_prayer && (
              <span className="text-xs font-mono-tabular text-[#0F5E47] dark:text-emerald-300 font-semibold">
                {copy.prayer.nextPrefix} {prayerName(prayerData.current_status.next_prayer)}
              </span>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16 text-sm text-[#54605A] gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-[#0F5E47]" />
              <span>{copy.prayer.calculating}</span>
            </div>
          ) : (
            <div className="divide-y divide-[#DFDBD0] dark:divide-[#1D2B25]">
              {prayerRows.map((row) => {
                const isNext =
                  prayerData?.current_status?.next_prayer?.toLowerCase() === row.key;
                const accent = PRAYER_ROW_ACCENTS[row.key] || {
                  text: 'text-[#141B18]',
                  dot: 'bg-emerald-600',
                  rowBg: '',
                };
                return (
                  <div
                    key={row.key}
                    className={`flex items-center justify-between px-6 py-4 transition-colors ${
                      isNext
                        ? 'bg-gradient-to-r from-emerald-600/12 via-teal-600/8 to-transparent'
                        : accent.rowBg
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 rounded-full shrink-0 ${accent.dot}`}
                      />
                      <span className={`text-sm font-semibold ${accent.text}`}>
                        {row.name}
                      </span>
                      {isNext && (
                        <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                          {copy.prayer.upcoming}
                        </span>
                      )}
                    </div>
                    <span className="font-mono-tabular text-base font-semibold text-[#141B18] dark:text-[#EDF4F2]">
                      {row.time}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 rounded-2xl border border-amber-600/25 dark:border-amber-500/20 bg-gradient-to-b from-amber-50/40 via-white to-cyan-50/30 dark:from-[#121D1A] dark:via-[#101A16] dark:to-[#0E191B] p-6 space-y-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#DFDBD0] dark:border-[#1D2B25] pb-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#141B18] dark:text-[#EDF4F2]">
                {copy.prayer.qiblaTitle}
              </h2>
              <p className="text-xs text-[#54605A] dark:text-[#98A69F]">
                {copy.prayer.qiblaSub}
              </p>
            </div>
            <Compass className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          </div>

          {qiblaData ? (
            <div className="flex flex-col items-center space-y-5">
              <div className="relative h-64 w-64 flex items-center justify-center">
                <svg viewBox="0 0 220 220" className="h-full w-full">
                  <circle
                    cx="110"
                    cy="110"
                    r="98"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    className="text-amber-500/55 dark:text-amber-400/45"
                  />
                  <circle
                    cx="110"
                    cy="110"
                    r="76"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeDasharray="3 4"
                    className="text-cyan-700/45 dark:text-cyan-400/35"
                  />

                  {compassTicks.map((deg) => (
                    <line
                      key={deg}
                      x1="110"
                      y1={deg % 45 === 0 ? '13' : '16'}
                      x2="110"
                      y2="22"
                      transform={`rotate(${deg} 110 110)`}
                      stroke="currentColor"
                      strokeWidth={deg % 90 === 0 ? '2' : '1'}
                      className={
                        deg === 0
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-[#8B9690] dark:text-[#4F635B]'
                      }
                    />
                  ))}

                  <text x="110" y="34" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[11px] font-bold font-mono-tabular">
                    {lang === 'ar' ? 'ش 0°' : 'N 0°'}
                  </text>
                  <text x="188" y="114" textAnchor="middle" className="fill-cyan-800 dark:fill-cyan-300 text-[10px] font-semibold font-mono-tabular">
                    {lang === 'ar' ? 'شر 90°' : 'E 90°'}
                  </text>
                  <text x="110" y="196" textAnchor="middle" className="fill-amber-800 dark:fill-amber-300 text-[10px] font-semibold font-mono-tabular">
                    {lang === 'ar' ? 'ج 180°' : 'S 180°'}
                  </text>
                  <text x="32" y="114" textAnchor="middle" className="fill-indigo-800 dark:fill-indigo-300 text-[10px] font-semibold font-mono-tabular">
                    {lang === 'ar' ? 'غ 270°' : 'W 270°'}
                  </text>

                  {!qiblaData.at_kaaba && (
                    <g
                      transform={`rotate(${qiblaData.qibla_direction} 110 110)`}
                      className="transition-transform duration-500"
                    >
                      <polygon
                        points="110,40 118,110 110,100 102,110"
                        className="fill-[#0F5E47] dark:fill-emerald-400"
                      />
                      <polygon
                        points="110,174 115,110 110,118 105,110"
                        className="fill-[#D4CFC2] dark:fill-[#2C3F38]"
                      />
                      <rect
                        x="104"
                        y="32"
                        width="12"
                        height="12"
                        rx="2"
                        fill="#111827"
                        stroke="#F59E0B"
                        strokeWidth="1.5"
                      />
                    </g>
                  )}

                  <circle
                    cx="110"
                    cy="110"
                    r="6"
                    className="fill-amber-500 dark:fill-amber-400"
                  />
                </svg>
              </div>

              {qiblaData.at_kaaba ? (
                <p className="text-xs text-center font-medium text-emerald-800 dark:text-emerald-300">
                  {copy.prayer.atKaabaFallback}
                </p>
              ) : (
                <p className="text-xs text-center text-[#54605A] dark:text-[#98A69F]">
                  {copy.prayer.faceBearingPrefix}{' '}
                  <strong className="text-[#141B18] dark:text-white">
                    {qiblaData.qibla_direction}°
                  </strong>{' '}
                  {copy.prayer.faceBearingSuffix} ({localizeCompassBearing(qiblaData.compass_bearing)})
                </p>
              )}

              <div className="w-full grid grid-cols-2 gap-3 text-center border-t border-[#DFDBD0] dark:border-[#1D2B25] pt-4">
                <div className="rounded-xl bg-emerald-500/8 dark:bg-emerald-500/10 py-2.5 px-2">
                  <p className="text-xs text-[#54605A] dark:text-[#98A69F]">
                    {copy.prayer.trueNorthBearing}
                  </p>
                  <p className="font-mono-tabular text-lg font-semibold text-[#0F5E47] dark:text-emerald-300">
                    {qiblaData.qibla_direction}° {localizeCompassBearing(qiblaData.compass_bearing)}
                  </p>
                </div>
                <div className="rounded-xl bg-amber-500/10 dark:bg-amber-500/12 py-2.5 px-2">
                  <p className="text-xs text-[#54605A] dark:text-[#98A69F]">
                    {copy.prayer.distanceToKaaba}
                  </p>
                  <p className="font-mono-tabular text-lg font-semibold text-amber-700 dark:text-amber-300">
                    {Math.round(qiblaData.distance_km).toLocaleString()} {copy.prayer.kmUnit}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-sm text-[#54605A]">
              {copy.prayer.loadingQibla}
            </div>
          )}
        </section>
      </div>

      {eventsData && (
        <section className="rounded-2xl border border-indigo-700/20 dark:border-indigo-500/20 bg-white dark:bg-[#101A16] p-6 space-y-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DFDBD0] dark:border-[#1D2B25] pb-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600/12 dark:bg-indigo-500/18 text-indigo-700 dark:text-indigo-300">
                <Calendar className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-[#141B18] dark:text-[#EDF4F2]">
                  {copy.prayer.calendarTitle}
                </h2>
                <p className="text-xs text-[#54605A] dark:text-[#98A69F]">
                  {copy.prayer.todayPrefix}{' '}
                  <strong className="text-[#141B18] dark:text-[#EDF4F2]">
                    {todayHijriDisplay}
                  </strong>
                  {nextEvent
                    ? ` · ${copy.prayer.nextEventPrefix} ${nextEvent.displayName} (${nextEvent.day} ${nextEvent.monthName} ${nextEvent.eventYear} ${hijriYearSuffix})`
                    : ''}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#54605A] dark:text-[#98A69F]">
              <MapPin className="h-3.5 w-3.5 text-amber-600" />
              <span>{copy.prayer.ummAlQuraNote}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedEvents.map((ev, idx) => {
              const accents = [
                'border-emerald-600/30 bg-emerald-50/55 dark:border-emerald-500/25 dark:bg-emerald-950/25',
                'border-cyan-600/30 bg-cyan-50/55 dark:border-cyan-500/25 dark:bg-cyan-950/25',
                'border-amber-600/30 bg-amber-50/55 dark:border-amber-500/25 dark:bg-amber-950/20',
                'border-indigo-600/30 bg-indigo-50/55 dark:border-indigo-500/25 dark:bg-indigo-950/25',
                'border-rose-600/30 bg-rose-50/50 dark:border-rose-500/25 dark:bg-rose-950/20',
                'border-teal-600/30 bg-teal-50/55 dark:border-teal-500/25 dark:bg-teal-950/25',
              ];
              const cardTheme = ev.isUpcomingThisYear
                ? accents[idx % accents.length]
                : 'border-[#DFDBD0] dark:border-[#24352F] bg-[#F7F5EE]/70 dark:bg-[#0B1214]';
              return (
                <div
                  key={`${ev.month}-${ev.day}-${ev.name}`}
                  className={`rounded-xl border p-4 space-y-1.5 ${cardTheme}`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono-tabular">
                    <span
                      className={
                        ev.isUpcomingThisYear
                          ? 'text-[#0F5E47] dark:text-emerald-300 font-semibold'
                          : 'text-indigo-700 dark:text-indigo-300 font-medium'
                      }
                    >
                      {ev.day} {ev.monthName} {ev.eventYear} {hijriYearSuffix}
                    </span>
                    <span className="text-[#54605A] dark:text-[#98A69F]">
                      ~{ev.approxDays}{dayUnit}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#141B18] dark:text-[#EDF4F2]">
                    {ev.displayName}
                  </p>
                  <p className="text-xs text-[#54605A] dark:text-[#98A69F] leading-relaxed">
                    {ev.displayDescription}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
