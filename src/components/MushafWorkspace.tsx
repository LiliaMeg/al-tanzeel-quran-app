import { useI18n } from '../i18n/I18nContext';
import MushafPageView from './MushafPageView';
import ReaderStudio from './ReaderStudio';
import SearchStudio from './SearchStudio';
import TajweedStudio from './TajweedStudio';
import {
  ActiveAudioTrack,
  BookmarkEntry,
  SurahSummary,
  TranslationKey,
} from '../types/quran';

export type MushafViewMode = 'surah' | 'page' | 'tajweed' | 'search';

interface MushafWorkspaceProps {
  mode: MushafViewMode;
  onChangeMode: (mode: MushafViewMode) => void;
  surahs: SurahSummary[];
  activeSurahNumber: number;
  activeMushafPage: number;
  onChangeMushafPage: (page: number) => void;
  scrollToAyah: number | null;
  onClearScrollTarget: () => void;
  onSelectSurah: (surahNumber: number) => void;
  onOpenSurahFromSearch: (surahNumber: number, ayahNumber?: number) => void;
  translationKey: TranslationKey;
  onChangeTranslation: (key: TranslationKey) => void;
  selectedReciterId: number;
  onChangeReciter: (id: number) => void;
  bookmarks: BookmarkEntry[];
  onToggleBookmark: (entry: BookmarkEntry) => void;
  notes: Record<string, string>;
  onSaveNote: (verseKey: string, note: string) => void;
  activeTrack: ActiveAudioTrack | null;
  onPlayTrack: (track: ActiveAudioTrack) => void;
  onOpenTafsir: (payload: {
    surahNumber: number;
    surahName: string;
    ayahNumber: number;
    verseKey: string;
    arabic: string;
    translation: string;
  }) => void;
  onRegisterAudioNavigator: (nav: {
    onPrev: () => void;
    onNext: () => void;
    hasPrev: boolean;
    hasNext: boolean;
  } | null) => void;
}

export default function MushafWorkspace({
  mode,
  onChangeMode,
  surahs,
  activeSurahNumber,
  activeMushafPage,
  onChangeMushafPage,
  scrollToAyah,
  onClearScrollTarget,
  onSelectSurah,
  onOpenSurahFromSearch,
  translationKey,
  onChangeTranslation,
  selectedReciterId,
  onChangeReciter,
  bookmarks,
  onToggleBookmark,
  notes,
  onSaveNote,
  activeTrack,
  onPlayTrack,
  onOpenTafsir,
  onRegisterAudioNavigator,
}: MushafWorkspaceProps) {
  const { copy } = useI18n();

  const modeTabs = [
    {
      id: 'surah',
      label: copy.mushaf.tabSurah,
      activeClass: 'bg-gradient-to-r from-[#0F5E47] to-[#0E7490] text-white shadow-xs',
    },
    {
      id: 'page',
      label: copy.mushaf.tabPage,
      activeClass: 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-xs',
    },
    {
      id: 'tajweed',
      label: copy.mushaf.tabTajweed,
      activeClass: 'bg-gradient-to-r from-rose-600 to-indigo-600 text-white shadow-xs',
    },
    {
      id: 'search',
      label: copy.mushaf.tabSearch,
      activeClass: 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-xs',
    },
  ] as const;

  return (
    <div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
        <div className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-[#DFDBD0] dark:border-[#1E2B26] bg-white/80 dark:bg-[#121C19] p-1.5 shadow-xs">
          {modeTabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id !== 'surah' && item.id !== 'tajweed') {
                  onRegisterAudioNavigator(null);
                }
                onChangeMode(item.id);
              }}
              className={`tactile-btn px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                mode === item.id
                  ? item.activeClass
                  : 'text-[#5C6660] dark:text-[#98A69F] hover:text-[#171B19] dark:hover:text-white hover:bg-[#F3F1EC] dark:hover:bg-[#182420]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {mode === 'surah' && (
        <ReaderStudio
          surahs={surahs}
          activeSurahNumber={activeSurahNumber}
          scrollToAyah={scrollToAyah}
          onClearScrollTarget={onClearScrollTarget}
          onSelectSurah={onSelectSurah}
          translationKey={translationKey}
          onChangeTranslation={onChangeTranslation}
          selectedReciterId={selectedReciterId}
          onChangeReciter={onChangeReciter}
          bookmarks={bookmarks}
          onToggleBookmark={onToggleBookmark}
          notes={notes}
          onSaveNote={onSaveNote}
          activeTrack={activeTrack}
          onPlayTrack={onPlayTrack}
          onOpenTafsir={onOpenTafsir}
          onRegisterAudioNavigator={onRegisterAudioNavigator}
        />
      )}

      {mode === 'page' && (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 pb-24">
          <MushafPageView
            surahs={surahs}
            pageNumber={activeMushafPage}
            onChangePage={onChangeMushafPage}
            selectedReciterId={selectedReciterId}
            onPlayTrack={onPlayTrack}
            onOpenTafsir={onOpenTafsir}
          />
        </div>
      )}

      {mode === 'tajweed' && (
        <TajweedStudio
          surahs={surahs}
          selectedReciterId={selectedReciterId}
          onPlayTrack={onPlayTrack}
          onOpenSurah={onOpenSurahFromSearch}
          onRegisterAudioNavigator={onRegisterAudioNavigator}
        />
      )}

      {mode === 'search' && (
        <SearchStudio
          surahs={surahs}
          selectedReciterId={selectedReciterId}
          onPlayTrack={onPlayTrack}
          onOpenSurah={onOpenSurahFromSearch}
          onOpenTafsir={onOpenTafsir}
        />
      )}
    </div>
  );
}
