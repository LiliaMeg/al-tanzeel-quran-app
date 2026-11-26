import { useI18n } from '../i18n/I18nContext';

export function CrestIcon({ className = 'w-8 h-8' }: { className?: string }) {
  const rays = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={className}
    >
      <circle cx="32" cy="32" r="30" fill="#0B3B35" stroke="#F59E0B" strokeWidth="2.5" />
      {rays.map((deg, idx) => (
        <polygon
          key={deg}
          points="32,5 36,16 32,22 28,16"
          transform={`rotate(${deg} 32 32)`}
          fill={idx % 2 === 0 ? '#0E7490' : '#0F5E47'}
          stroke="#FBBF24"
          strokeWidth="0.9"
        />
      ))}
      <rect
        x="19"
        y="19"
        width="26"
        height="26"
        transform="rotate(22.5 32 32)"
        fill="#1E3A8A"
        fillOpacity="0.6"
        stroke="#FBBF24"
        strokeWidth="1.2"
      />
      <rect
        x="19"
        y="19"
        width="26"
        height="26"
        transform="rotate(67.5 32 32)"
        fill="#0F5E47"
        fillOpacity="0.88"
        stroke="#FBBF24"
        strokeWidth="1.2"
      />
      <circle cx="32" cy="32" r="14" fill="#07261D" stroke="#FDE68A" strokeWidth="1.3" />
      <circle cx="32" cy="32" r="5" fill="#F59E0B" />
    </svg>
  );
}

export function ShamsaMedallion({ compact = false }: { compact?: boolean }) {
  const { lang } = useI18n();
  const rays = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <div
      className={`relative flex items-center justify-center w-full bg-gradient-to-br from-[#0F5E47] via-[#0B3D42] to-[#1E1B4B] overflow-hidden select-none ${
        compact ? 'py-4 px-6' : 'h-full min-h-[290px] p-8'
      }`}
    >
      <svg
        viewBox="0 0 320 320"
        aria-label={
          lang === 'ar'
            ? 'شعار التنزيل المزخرف'
            : 'Al-Tanzeel illuminated geometric rosette'
        }
        className={compact ? 'w-32 h-32 sm:w-36 sm:h-36 drop-shadow-lg' : 'w-64 h-64 sm:w-72 sm:h-72 drop-shadow-xl'}
      >
        <defs>
          <radialGradient id="shamsaGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.32" />
            <stop offset="65%" stopColor="#06B6D4" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#07261D" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="160" cy="160" r="154" fill="url(#shamsaGlow)" />

        <circle
          cx="160"
          cy="160"
          r="142"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="1.5"
          strokeOpacity="0.65"
        />
        <circle
          cx="160"
          cy="160"
          r="130"
          fill="none"
          stroke="#67E8F9"
          strokeWidth="0.9"
          strokeDasharray="3 5"
          strokeOpacity="0.55"
        />

        {rays.map((deg, idx) => (
          <g key={deg} transform={`rotate(${deg} 160 160)`}>
            <polygon
              points="160,24 174,64 160,88 146,64"
              fill={idx % 2 === 0 ? '#0E7490' : '#0F5E47'}
              stroke="#FBBF24"
              strokeWidth="1"
              strokeOpacity="0.9"
            />
            <line
              x1="160"
              y1="24"
              x2="160"
              y2="88"
              stroke="#FDE68A"
              strokeWidth="0.7"
              strokeOpacity="0.5"
            />
          </g>
        ))}

        <g transform="rotate(22.5 160 160)">
          <rect
            x="92"
            y="92"
            width="136"
            height="136"
            fill="#1E3A8A"
            fillOpacity="0.65"
            stroke="#FBBF24"
            strokeWidth="1.5"
          />
        </g>
        <g transform="rotate(67.5 160 160)">
          <rect
            x="92"
            y="92"
            width="136"
            height="136"
            fill="#0F5E47"
            fillOpacity="0.88"
            stroke="#FBBF24"
            strokeWidth="1.5"
          />
        </g>

        <circle
          cx="160"
          cy="160"
          r="74"
          fill="#0B3B35"
          stroke="#F59E0B"
          strokeWidth="2.5"
        />
        <circle
          cx="160"
          cy="160"
          r="66"
          fill="none"
          stroke="#FDE68A"
          strokeWidth="0.85"
          strokeOpacity="0.7"
        />

        <text
          x="160"
          y={lang === 'ar' ? '170' : '168'}
          textAnchor="middle"
          direction={lang === 'ar' ? 'rtl' : 'ltr'}
          lang={lang}
          className={
            lang === 'ar'
              ? 'font-quran fill-[#FDE68A] text-[44px] font-semibold'
              : 'font-display fill-[#FDE68A] text-[25px] font-semibold tracking-wide'
          }
        >
          {lang === 'ar' ? 'التنزيل' : 'Al-Tanzeel'}
        </text>
      </svg>
    </div>
  );
}

export function KhatamLattice() {
  const { lang } = useI18n();
  const angles = Array.from({ length: 8 }, (_, i) => i * 45);

  return (
    <div className="relative flex items-center justify-center w-full h-full min-h-[210px] bg-gradient-to-br from-[#1E3A8A] via-[#0F5E47] to-[#082829] p-6 overflow-hidden select-none">
      <svg
        viewBox="0 0 240 240"
        aria-label={
          lang === 'ar'
            ? 'زخرفة المتشابهات الهندسية'
            : 'Mutashabihat sacred geometric star lattice'
        }
        className="w-48 h-48"
      >
        <circle
          cx="120"
          cy="120"
          r="104"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="1.2"
          strokeOpacity="0.55"
        />
        {angles.map((deg, idx) => (
          <g key={deg} transform={`rotate(${deg} 120 120)`}>
            <polygon
              points="120,24 138,76 120,104 102,76"
              fill={idx % 2 === 0 ? '#0E7490' : '#135A45'}
              stroke="#FBBF24"
              strokeWidth="1"
            />
          </g>
        ))}
        <rect
          x="74"
          y="74"
          width="92"
          height="92"
          fill="none"
          stroke="#FBBF24"
          strokeWidth="1.5"
        />
        <rect
          x="74"
          y="74"
          width="92"
          height="92"
          transform="rotate(45 120 120)"
          fill="#0B3835"
          fillOpacity="0.82"
          stroke="#FBBF24"
          strokeWidth="1.5"
        />
        <circle cx="120" cy="120" r="42" fill="#0F4C3A" stroke="#FDE68A" strokeWidth="1.5" />
        <text
          x="120"
          y={lang === 'ar' ? '128' : '124'}
          textAnchor="middle"
          direction={lang === 'ar' ? 'rtl' : 'ltr'}
          lang={lang}
          className={
            lang === 'ar'
              ? 'font-quran fill-[#FDE68A] text-[24px]'
              : 'font-display fill-[#FDE68A] text-[12px] font-semibold tracking-tight'
          }
        >
          {lang === 'ar' ? 'متشابهات' : 'Mutashabihat'}
        </text>
      </svg>
    </div>
  );
}
