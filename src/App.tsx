import { useCallback, useEffect, useState } from 'react';
import AudioBar from './components/AudioBar';
import CompanionStudio, { CompanionMode } from './components/CompanionStudio';
import HifzWorkspace from './components/HifzWorkspace';
import MushafWorkspace, { MushafViewMode } from './components/MushafWorkspace';
import OverviewPage from './components/OverviewPage';
import PrayerQiblaStudio from './components/PrayerQiblaStudio';
import TafsirDrawer from './components/TafsirDrawer';
import TopBar from './components/TopBar';
import { useUserSession } from './contexts/UserSessionContext';
import { usePersistentState } from './hooks/usePersistentState';
import { useI18n } from './i18n/I18nContext';
import { fetchAllSurahs } from './services/api';
import {
  ActiveAudioTrack,
  AppTab,
  SurahSummary,
} from './types/quran';

export default function App() {
  const { lang, copy } = useI18n();
  const {
    activeSurahNumber,
    activeMushafPage,
    translationKey,
    selectedReciterId,
    bookmarks,
    notes,
    hifzMap,
    hifzRecords,
    updateActiveSurah,
    updateActiveMushafPage,
    updateTranslationKey,
    updateSelectedReciterId,
    toggleBookmark,
    saveNote,
    updateHifz,
  } = useUserSession();
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [mushafMode, setMushafMode] = useState<MushafViewMode>('surah');
  const [hifzSubTab, setHifzSubTab] = useState<'recall' | 'mutashabihat'>('recall');
  const [companionMode, setCompanionMode] = useState<CompanionMode>('duas');
  const [isDark, setIsDark] = usePersistentState<boolean>('tanzeel.theme.dark', false);

  const [surahs, setSurahs] = useState<SurahSummary[]>([]);
  const [loadingSurahs, setLoadingSurahs] = useState(true);
  const [scrollToAyah, setScrollToAyah] = useState<number | null>(null);

  const [activeTrack, setActiveTrack] = useState<ActiveAudioTrack | null>(null);
  const [audioNav, setAudioNav] = useState<{
    onPrev: () => void;
    onNext: () => void;
    hasPrev: boolean;
    hasNext: boolean;
  } | null>(null);

  const [tafsirTarget, setTafsirTarget] = useState<{
    surahNumber: number;
    surahName: string;
    ayahNumber: number;
    verseKey: string;
    arabic: string;
    translation: string;
  } | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    if (lang === 'ar') {
      document.title = 'التنزيل — المصحف الشامل، التجويد، الحفظ ورفيق المسلم';
    } else {
      document.title = 'Al-Tanzeel — Complete Quranic Mushaf, Tajweed, Hifz & Companion';
      updateTranslationKey((prev) => (prev === 'french' ? 'sahih_international' : prev));
    }
  }, [lang, updateTranslationKey]);

  useEffect(() => {
    fetchAllSurahs()
      .then((list) => {
        setSurahs(list);
        setLoadingSurahs(false);
      })
      .catch(() => setLoadingSurahs(false));
  }, []);

  const handleOpenSurah = useCallback(
    (surahNumber: number, ayahNumber?: number) => {
      const surahMeta = surahs.find((s) => s.number === surahNumber);
      updateActiveSurah(surahNumber, surahMeta?.pages?.[0]);
      setScrollToAyah(ayahNumber ?? null);
      setMushafMode('surah');
      setActiveTab('mushaf');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [surahs, updateActiveSurah]
  );

  const handleOpenMushafMode = useCallback(
    (mode: MushafViewMode, pageNumber?: number) => {
      if (pageNumber !== undefined) {
        updateActiveMushafPage(pageNumber);
      }
      setMushafMode(mode);
      setActiveTab('mushaf');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [updateActiveMushafPage]
  );

  const handleOpenHifzSubTab = useCallback((subTab: 'recall' | 'mutashabihat') => {
    setHifzSubTab(subTab);
    setActiveTab('hifz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenCompanionMode = useCallback((mode: CompanionMode) => {
    setCompanionMode(mode);
    setActiveTab('companion');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleClearScrollTarget = useCallback(() => {
    setScrollToAyah(null);
  }, []);

  const notesCount = Object.keys(notes).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5EE] text-[#141A17] dark:bg-[#090E0C] dark:text-[#EDF2EF] transition-colors duration-200">
      <TopBar
        activeTab={activeTab}
        mushafMode={mushafMode}
        hifzSubTab={hifzSubTab}
        companionMode={companionMode}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateMushafMode={(mode) => handleOpenMushafMode(mode)}
        onNavigateHifzSubTab={handleOpenHifzSubTab}
        onNavigateCompanionMode={handleOpenCompanionMode}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
      />

      <div className="flex-1">
        {activeTab === 'home' && (
          <OverviewPage
            surahs={surahs}
            loadingSurahs={loadingSurahs}
            bookmarks={bookmarks}
            hifzMap={hifzMap}
            notesCount={notesCount}
            lastSurahNumber={activeSurahNumber}
            lastMushafPage={activeMushafPage}
            selectedReciterId={selectedReciterId}
            onOpenSurah={handleOpenSurah}
            onOpenMushafMode={handleOpenMushafMode}
            onOpenHifzSubTab={handleOpenHifzSubTab}
            onOpenCompanionMode={handleOpenCompanionMode}
            onNavigateTab={setActiveTab}
            onPlayTrack={setActiveTrack}
            onOpenTafsir={setTafsirTarget}
          />
        )}

        {activeTab === 'mushaf' && (
          <MushafWorkspace
            mode={mushafMode}
            onChangeMode={setMushafMode}
            surahs={surahs}
            activeSurahNumber={activeSurahNumber}
            activeMushafPage={activeMushafPage}
            onChangeMushafPage={updateActiveMushafPage}
            scrollToAyah={scrollToAyah}
            onClearScrollTarget={handleClearScrollTarget}
            onSelectSurah={(num) => {
              const surahMeta = surahs.find((s) => s.number === num);
              updateActiveSurah(num, surahMeta?.pages?.[0]);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenSurahFromSearch={handleOpenSurah}
            translationKey={translationKey}
            onChangeTranslation={updateTranslationKey}
            selectedReciterId={selectedReciterId}
            onChangeReciter={updateSelectedReciterId}
            bookmarks={bookmarks}
            onToggleBookmark={toggleBookmark}
            notes={notes}
            onSaveNote={saveNote}
            activeTrack={activeTrack}
            onPlayTrack={setActiveTrack}
            onOpenTafsir={setTafsirTarget}
            onRegisterAudioNavigator={setAudioNav}
          />
        )}

        {activeTab === 'hifz' && (
          <HifzWorkspace
            subTab={hifzSubTab}
            onChangeSubTab={setHifzSubTab}
            surahs={surahs}
            initialSurahNumber={activeSurahNumber}
            selectedReciterId={selectedReciterId}
            hifzMap={hifzMap}
            hifzRecords={hifzRecords}
            onUpdateHifz={updateHifz}
            onPlayTrack={setActiveTrack}
            onOpenSurah={handleOpenSurah}
          />
        )}

        {activeTab === 'prayer' && <PrayerQiblaStudio />}

        {activeTab === 'companion' && (
          <CompanionStudio mode={companionMode} onChangeMode={setCompanionMode} />
        )}
      </div>

      <footer className="border-t border-[#DFDBD0] dark:border-[#1D2B25] py-6 mt-auto">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#54605A] dark:text-[#98A69F]">
          <p>
            <span
              dir={lang === 'ar' ? 'rtl' : 'ltr'}
              lang={lang}
              className={`${
                lang === 'ar' ? 'font-quran text-base' : 'font-display text-sm font-semibold'
              } text-[#0F4C3A] dark:text-emerald-400 me-1.5`}
            >
              {lang === 'ar' ? 'التنزيل' : 'Al-Tanzeel'}
            </span>
            — {copy.footer.tagline}
          </p>
          <p>{copy.footer.sourceNote}</p>
        </div>
      </footer>

      <TafsirDrawer
        target={tafsirTarget}
        onClose={() => setTafsirTarget(null)}
      />

      <AudioBar
        track={activeTrack}
        onClose={() => setActiveTrack(null)}
        onPrevAyah={audioNav?.onPrev}
        onNextAyah={audioNav?.onNext}
        hasPrev={audioNav?.hasPrev}
        hasNext={audioNav?.hasNext}
      />
    </div>
  );
}
