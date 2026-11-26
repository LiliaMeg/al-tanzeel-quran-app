import { useState } from 'react';
import { useI18n } from '../i18n/I18nContext';
import HifzLab from './HifzLab';
import MutashabihatLab from './MutashabihatLab';
import { ActiveAudioTrack, HifzStatus, SurahSummary } from '../types/quran';

interface HifzWorkspaceProps {
  subTab?: 'recall' | 'mutashabihat';
  onChangeSubTab?: (tab: 'recall' | 'mutashabihat') => void;
  surahs: SurahSummary[];
  initialSurahNumber: number;
  selectedReciterId: number;
  hifzMap: Record<string, HifzStatus>;
  onUpdateHifz: (verseKey: string, status: HifzStatus) => void;
  onPlayTrack: (track: ActiveAudioTrack) => void;
  onOpenSurah: (surahNumber: number, ayahNumber?: number) => void;
}

export default function HifzWorkspace({
  subTab: controlledSubTab,
  onChangeSubTab,
  surahs,
  initialSurahNumber,
  selectedReciterId,
  hifzMap,
  onUpdateHifz,
  onPlayTrack,
  onOpenSurah,
}: HifzWorkspaceProps) {
  const { copy } = useI18n();
  const [internalSubTab, setInternalSubTab] = useState<'recall' | 'mutashabihat'>('recall');
  const subTab = controlledSubTab ?? internalSubTab;
  const setSubTab = onChangeSubTab ?? setInternalSubTab;

  return (
    <div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
        <div className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-[#DCE8E2] dark:border-[#243931] bg-gradient-to-r from-[#EEF6F2] via-[#F4F2EC] to-[#EDF4F8] dark:from-[#12221C] dark:via-[#16221E] dark:to-[#121F24] p-1.5">
          <button
            type="button"
            onClick={() => setSubTab('recall')}
            className={`tactile-btn px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
              subTab === 'recall'
                ? 'bg-gradient-to-r from-[#0F5E47] to-[#0E7490] text-white shadow-sm'
                : 'text-[#4F5E57] dark:text-[#A4B3AC] hover:text-[#141A17] dark:hover:text-white'
            }`}
          >
            {copy.hifz.subTabRecall}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('mutashabihat')}
            className={`tactile-btn px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
              subTab === 'mutashabihat'
                ? 'bg-gradient-to-r from-[#B45309] to-[#4338CA] text-white shadow-sm'
                : 'text-[#4F5E57] dark:text-[#A4B3AC] hover:text-[#141A17] dark:hover:text-white'
            }`}
          >
            {copy.hifz.subTabMutashabihat}
          </button>
        </div>
      </div>

      {subTab === 'recall' ? (
        <HifzLab
          surahs={surahs}
          initialSurahNumber={initialSurahNumber}
          selectedReciterId={selectedReciterId}
          hifzMap={hifzMap}
          onUpdateHifz={onUpdateHifz}
          onPlayTrack={onPlayTrack}
        />
      ) : (
        <MutashabihatLab
          surahs={surahs}
          selectedReciterId={selectedReciterId}
          onPlayTrack={onPlayTrack}
          onOpenSurah={onOpenSurah}
        />
      )}
    </div>
  );
}
