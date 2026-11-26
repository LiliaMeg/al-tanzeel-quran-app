import { useEffect, useRef, useState } from 'react';
import {
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { ActiveAudioTrack } from '../types/quran';

interface AudioBarProps {
  track: ActiveAudioTrack | null;
  onClose: () => void;
  onPrevAyah?: () => void;
  onNextAyah?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

const LOOP_CYCLE: (1 | 3 | 5 | 0)[] = [1, 3, 5, 0];
const SPEED_CYCLE = [0.75, 1, 1.25];

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function AudioBar({
  track,
  onClose,
  onPrevAyah,
  onNextAyah,
  hasPrev = false,
  hasNext = false,
}: AudioBarProps) {
  const { copy } = useI18n();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loopTarget, setLoopTarget] = useState<1 | 3 | 5 | 0>(1);
  const [loopCompleted, setLoopCompleted] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [audioError, setAudioError] = useState<string | null>(null);

  useEffect(() => {
    setLoopCompleted(0);
    setAudioError(null);
    setCurrentTime(0);
    setDuration(0);

    if (!track || !audioRef.current) return;
    const el = audioRef.current;
    el.src = track.audioUrl;
    el.playbackRate = playbackRate;
    el.play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }, [track]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  if (!track) return null;

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setAudioError(copy.audio.unablePlay));
    }
  };

  const handleEnded = () => {
    const nextCount = loopCompleted + 1;
    if (loopTarget === 0 || nextCount < loopTarget) {
      setLoopCompleted(nextCount);
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => setIsPlaying(false));
      }
      return;
    }

    setLoopCompleted(0);
    if (hasNext && onNextAyah && !track.isFullSurah) {
      onNextAyah();
    } else {
      setIsPlaying(false);
    }
  };

  const cycleLoop = () => {
    const idx = LOOP_CYCLE.indexOf(loopTarget);
    setLoopTarget(LOOP_CYCLE[(idx + 1) % LOOP_CYCLE.length]);
    setLoopCompleted(0);
  };

  const cycleSpeed = () => {
    const idx = SPEED_CYCLE.indexOf(playbackRate);
    setPlaybackRate(SPEED_CYCLE[(idx + 1) % SPEED_CYCLE.length]);
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      role="region"
      aria-label="Quran audio recitation player"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-emerald-700/25 dark:border-emerald-500/25 bg-gradient-to-r from-[#F4FAF7]/95 via-white/95 to-[#F1F8FB]/95 dark:from-[#0E1E18]/95 dark:via-[#111B18]/95 dark:to-[#0F1D22]/95 backdrop-blur-md shadow-lg"
    >
      <div className="h-[2px] w-full bg-gradient-to-r from-[#0F5E47] via-[#0E7490] via-[#D99B26] to-[#BE123C]" />
      <audio
        ref={audioRef}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={handleEnded}
        onError={() => {
          setIsPlaying(false);
          setAudioError(copy.audio.unavailable);
        }}
      />

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="min-w-0 flex items-center gap-3">
          <div className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#0F5E47] to-[#0E7490] text-white shadow-xs">
            <Volume2 className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#171B19] dark:text-[#EDF2EF] truncate">
              {track.surahName}
              <span className="mx-1.5 text-amber-600 dark:text-amber-400">·</span>
              <span className="font-mono-tabular text-xs text-emerald-700 dark:text-emerald-300">
                {track.isFullSurah
                  ? copy.audio.fullSurah
                  : `${copy.audio.ayahLabel} ${track.verseKey}`}
              </span>
            </p>
            <p className="text-xs text-[#5C6660] dark:text-[#98A69F] truncate">
              {audioError ? audioError : track.reciterName}
            </p>
          </div>
        </div>

        <div dir="ltr" className="flex items-center gap-2 shrink-0">
          {!track.isFullSurah && (
            <button
              type="button"
              onClick={onPrevAyah}
              disabled={!hasPrev}
              aria-label="Previous ayah"
              className="p-2 rounded-lg text-[#5C6660] dark:text-[#98A69F] hover:text-emerald-700 dark:hover:text-emerald-300 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <SkipBack className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause recitation' : 'Play recitation'}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-r from-[#0F5E47] to-[#0E7490] hover:opacity-95 text-white shadow-sm transition-all cursor-pointer"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
          </button>

          {!track.isFullSurah && (
            <button
              type="button"
              onClick={onNextAyah}
              disabled={!hasNext}
              aria-label="Next ayah"
              className="p-2 rounded-lg text-[#5C6660] dark:text-[#98A69F] hover:text-emerald-700 dark:hover:text-emerald-300 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          )}
        </div>

        <div dir="ltr" className="hidden md:flex flex-1 max-w-md items-center gap-3">
          <span className="font-mono-tabular text-xs text-[#5C6660] dark:text-[#98A69F] w-10 text-right">
            {formatSeconds(currentTime)}
          </span>
          <input
            type="range"
            aria-label="Audio progress"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={(e) => {
              const next = Number(e.target.value);
              if (audioRef.current) {
                audioRef.current.currentTime = next;
              }
              setCurrentTime(next);
            }}
            className="w-full accent-emerald-700 dark:accent-emerald-500 h-1.5 cursor-pointer"
            style={{
              background: `linear-gradient(to right, #0F5E47 0%, #0E7490 ${progressPct}%, rgba(128,128,128,0.25) ${progressPct}%)`,
            }}
          />
          <span className="font-mono-tabular text-xs text-[#5C6660] dark:text-[#98A69F] w-10">
            {formatSeconds(duration)}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={cycleLoop}
            title={copy.audio.repeatTitle}
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-mono-tabular cursor-pointer ${
              loopTarget !== 1
                ? 'border-amber-600/50 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/35 dark:text-amber-200'
                : 'border-[#E5E2DA] dark:border-[#24352F] text-[#171B19] dark:text-[#EDF2EF] hover:border-emerald-700/40'
            }`}
          >
            <Repeat className="h-3 w-3" />
            <span>{loopTarget === 0 ? '∞' : `${loopTarget}x`}</span>
          </button>

          <button
            type="button"
            onClick={cycleSpeed}
            title={copy.audio.speedTitle}
            className={`rounded-md border px-2.5 py-1.5 text-xs font-mono-tabular cursor-pointer ${
              playbackRate !== 1
                ? 'border-cyan-600/50 bg-cyan-50 text-cyan-800 dark:border-cyan-500/40 dark:bg-cyan-950/35 dark:text-cyan-200'
                : 'border-[#E5E2DA] dark:border-[#24352F] text-[#171B19] dark:text-[#EDF2EF] hover:border-emerald-700/40'
            }`}
          >
            {playbackRate}x
          </button>

          <button
            type="button"
            onClick={() => {
              audioRef.current?.pause();
              onClose();
            }}
            aria-label="Close audio player"
            className="p-2 rounded-lg text-[#5C6660] dark:text-[#98A69F] hover:text-rose-700 dark:hover:text-rose-300 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
