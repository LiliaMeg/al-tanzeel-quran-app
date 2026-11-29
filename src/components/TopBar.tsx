import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Calculator,
  Compass,
  HandHeart,
  Home,
  Layers,
  LogIn,
  LogOut,
  Menu,
  Moon,
  RotateCcw,
  ScrollText,
  Search,
  Sparkles,
  Sun,
  User as UserIcon,
  Volume2,
  X,
} from 'lucide-react';
import { useUserSession } from '../contexts/UserSessionContext';
import { AppLanguage, useI18n } from '../i18n/I18nContext';
import { AppTab } from '../types/quran';
import { CompanionMode } from './CompanionStudio';
import { CrestIcon } from './GeometricArt';
import { MushafViewMode } from './MushafWorkspace';

interface TopBarProps {
  activeTab: AppTab;
  mushafMode: MushafViewMode;
  hifzSubTab: 'recall' | 'mutashabihat';
  companionMode: CompanionMode;
  onSelectTab: (tab: AppTab) => void;
  onNavigateMushafMode: (mode: MushafViewMode) => void;
  onNavigateHifzSubTab: (subTab: 'recall' | 'mutashabihat') => void;
  onNavigateCompanionMode: (mode: CompanionMode) => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

const LANG_OPTIONS: { code: AppLanguage; label: string }[] = [
  { code: 'ar', label: 'العربية' },
  { code: 'en', label: 'English' },
];

export default function TopBar({
  activeTab,
  mushafMode,
  hifzSubTab,
  companionMode,
  onSelectTab,
  onNavigateMushafMode,
  onNavigateHifzSubTab,
  onNavigateCompanionMode,
  isDark,
  onToggleTheme,
}: TopBarProps) {
  const { lang, setLang, copy } = useI18n();
  const {
    user,
    signingIn,
    syncingProfile,
    signInWithGoogle,
    signOutUser,
    resetMyProgress,
  } = useUserSession();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        setConfirmReset(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const navItems: { id: AppTab; label: string }[] = [
    { id: 'home', label: copy.nav.home },
    { id: 'mushaf', label: copy.nav.mushaf },
    { id: 'hifz', label: copy.nav.hifz },
    { id: 'prayer', label: copy.nav.prayer },
    { id: 'companion', label: copy.nav.companion },
  ];

  const userFirstName =
    user?.displayName?.trim().split(/\s+/)[0] ||
    user?.email?.split('@')[0] ||
    '';

  const handleConfirmReset = async () => {
    setResetting(true);
    try {
      await resetMyProgress();
      setConfirmReset(false);
      setMenuOpen(false);
    } finally {
      setResetting(false);
    }
  };

  const navigateAndClose = (fn: () => void) => {
    fn();
    setDrawerOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#E1DDD2] dark:border-[#1D2B25] bg-[#F7F5EE]/95 dark:bg-[#090E0C]/95 backdrop-blur-md">
        <div
          aria-hidden="true"
          className="h-1 w-full bg-gradient-to-r from-[#0F5E47] via-[#0E7490] via-[#D99B26] to-[#BE123C]"
        />
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-1.5 sm:gap-5 px-2.5 sm:px-6 lg:px-8 h-14 sm:h-16">
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={copy.nav.menuLabel}
              aria-expanded={drawerOpen}
              className="tactile-btn inline-flex items-center gap-1.5 rounded-xl border border-[#D8D3C5] dark:border-[#24352F] bg-white dark:bg-[#101A16] px-2 sm:px-2.5 py-1.5 sm:py-2 text-xs font-semibold text-[#141A17] dark:text-[#EDF2EF] shadow-xs hover:border-[#0F5E47]/50 dark:hover:border-emerald-500/40 cursor-pointer"
            >
              <Menu className="h-4 w-4 text-[#0F5E47] dark:text-emerald-300" />
              <span className="hidden sm:inline">{copy.nav.menuLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('home')}
              className="inline-flex items-center gap-1.5 sm:gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 cursor-pointer"
            >
              <CrestIcon className="h-6 w-6 sm:h-8 sm:w-8 shrink-0" />
              <span
                dir={lang === 'ar' ? 'rtl' : 'ltr'}
                lang={lang}
                className={`${
                  lang === 'ar'
                    ? 'font-quran text-lg sm:text-2xl'
                    : 'font-display text-base sm:text-2xl tracking-tight'
                } font-semibold bg-gradient-to-r from-[#0F5E47] via-[#0E7490] to-[#B45309] dark:from-emerald-300 dark:via-cyan-300 dark:to-amber-300 bg-clip-text text-transparent`}
              >
                {lang === 'ar' ? 'التنزيل' : 'Al-Tanzeel'}
              </span>
            </button>
          </div>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-5 lg:gap-6 overflow-x-auto no-scrollbar"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 ${
                    active
                      ? 'text-[#0F5E47] dark:text-emerald-300 font-semibold'
                      : 'text-[#54605A] dark:text-[#98A69F] hover:text-[#0E7490] dark:hover:text-cyan-300'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[17px] h-[2.5px] bg-gradient-to-r from-[#0F5E47] via-[#0E7490] to-[#D99B26]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <div
              role="group"
              aria-label={copy.nav.languageLabel}
              className="inline-flex items-center rounded-xl border border-[#D8D3C5] dark:border-[#24352F] bg-white dark:bg-[#101A16] p-0.5 shadow-xs"
            >
              {LANG_OPTIONS.map((opt) => {
                const active = lang === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLang(opt.code)}
                    className={`px-1.5 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[10px] sm:text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? 'bg-gradient-to-r from-[#0F5E47] to-[#0E7490] text-white shadow-xs'
                        : 'text-[#54605A] dark:text-[#98A69F] hover:text-[#141A17] dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? copy.nav.switchToLight : copy.nav.switchToDark}
              className="tactile-btn inline-flex items-center gap-2 rounded-xl border border-[#D8D3C5] dark:border-[#24352F] bg-white dark:bg-[#101A16] px-2 sm:px-3 py-1.5 sm:py-2 text-xs font-semibold text-[#141A17] dark:text-[#EDF2EF] shadow-xs hover:border-[#0F4C3A]/50 dark:hover:border-emerald-500/40 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              {isDark ? (
                <Sun className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-[#0F4C3A]" />
              )}
              <span className="hidden xl:inline">
                {isDark ? copy.nav.lightMode : copy.nav.darkMode}
              </span>
            </button>

            {user ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen((o) => !o);
                    setConfirmReset(false);
                  }}
                  className="tactile-btn inline-flex items-center gap-2 rounded-xl border border-emerald-600/35 dark:border-emerald-500/35 bg-emerald-50/75 dark:bg-emerald-950/35 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-[#0F5E47] dark:text-emerald-200 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={userFirstName}
                      referrerPolicy="no-referrer"
                      className="h-5 w-5 rounded-full object-cover"
                    />
                  ) : (
                    <UserIcon className="h-3.5 w-3.5" />
                  )}
                  <span className="hidden sm:inline max-w-[96px] truncate">
                    {syncingProfile ? copy.nav.syncingAccount : userFirstName}
                  </span>
                </button>

                {menuOpen && (
                  <div className="absolute end-0 mt-2 w-64 rounded-2xl border border-[#DFDBD0] dark:border-[#24352F] bg-white dark:bg-[#101A16] p-3.5 shadow-lg space-y-3 z-50">
                    <div className="border-b border-[#E5E2DA] dark:border-[#1E2B26] pb-2.5">
                      <p className="text-xs font-semibold text-[#141A17] dark:text-[#EDF2EF] truncate">
                        {user.displayName || userFirstName}
                      </p>
                      {user.email && (
                        <p className="text-[11px] text-[#54605A] dark:text-[#98A69F] truncate">
                          {user.email}
                        </p>
                      )}
                    </div>

                    {confirmReset ? (
                      <div className="rounded-xl border border-rose-500/30 bg-rose-50/70 dark:bg-rose-950/25 p-2.5 space-y-2">
                        <p className="text-xs font-semibold text-rose-900 dark:text-rose-200">
                          {copy.nav.resetConfirmTitle}
                        </p>
                        <p className="text-[11px] leading-relaxed text-rose-800/90 dark:text-rose-300/90">
                          {copy.nav.resetConfirmBody}
                        </p>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={resetting}
                            onClick={handleConfirmReset}
                            className="flex-1 rounded-lg bg-rose-700 hover:bg-rose-800 px-2.5 py-1.5 text-[11px] font-semibold text-white cursor-pointer disabled:opacity-50"
                          >
                            {copy.nav.resetConfirmBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmReset(false)}
                            className="rounded-lg border border-[#D8D3C5] dark:border-[#24352F] px-2.5 py-1.5 text-[11px] font-medium text-[#54605A] dark:text-[#98A69F] cursor-pointer"
                          >
                            {copy.nav.cancelBtn}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmReset(true)}
                          className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-amber-800 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30 cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                          <span>{copy.nav.resetProgress}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            void signOutUser();
                          }}
                          className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                        >
                          <LogOut className="h-3.5 w-3.5 shrink-0" />
                          <span>{copy.nav.signOut}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                disabled={signingIn}
                onClick={() => void signInWithGoogle()}
                className="tactile-btn inline-flex items-center gap-1 sm:gap-1.5 rounded-xl bg-gradient-to-r from-[#0F5E47] to-[#0E7490] hover:opacity-95 px-2 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold text-white shadow-xs whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <LogIn className="h-3.5 w-3.5 shrink-0" />
                <span>{signingIn ? copy.nav.signingIn : copy.nav.signIn}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label={copy.nav.menuSectionsTitle}>
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
          />

          <aside className="relative z-10 flex h-full w-80 max-w-[86vw] flex-col border-e border-[#DFDBD0] dark:border-[#1E2B26] bg-[#FAF8F2] dark:bg-[#0D1613] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5E2DA] dark:border-[#1E2B26] px-5 py-4 bg-gradient-to-r from-emerald-50/75 via-white to-amber-50/50 dark:from-[#10211B] dark:via-[#0F1B17] dark:to-[#18150E]">
              <div className="flex items-center gap-2.5">
                <CrestIcon className="h-7 w-7 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-[#141A17] dark:text-[#EDF2EF]">
                    {copy.nav.menuSectionsTitle}
                  </p>
                  <p className="text-[11px] text-[#54605A] dark:text-[#98A69F]">
                    {copy.nav.menuAllModules}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={copy.nav.closeMenu}
                className="rounded-lg border border-[#DFDBD0] dark:border-[#24352F] bg-white dark:bg-[#121C19] p-1.5 text-[#54605A] dark:text-[#98A69F] hover:text-[#141A17] dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
              <div>
                <button
                  type="button"
                  onClick={() => navigateAndClose(() => onSelectTab('home'))}
                  className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold cursor-pointer transition-colors ${
                    activeTab === 'home'
                      ? 'bg-gradient-to-r from-[#0F5E47] to-[#0E7490] text-white shadow-xs'
                      : 'text-[#141A17] dark:text-[#EDF2EF] hover:bg-emerald-500/10'
                  }`}
                >
                  <Home className="h-4 w-4 shrink-0" />
                  <span>{copy.nav.home}</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <p className="px-2 text-[11px] font-semibold uppercase tracking-wide text-[#0F5E47] dark:text-emerald-300">
                  {copy.nav.mushaf}
                </p>
                {(
                  [
                    { id: 'surah', label: copy.mushaf.tabSurah, icon: BookOpen },
                    { id: 'page', label: copy.mushaf.tabPage, icon: Layers },
                    { id: 'tajweed', label: copy.mushaf.tabTajweed, icon: Sparkles },
                    { id: 'search', label: copy.mushaf.tabSearch, icon: Search },
                  ] as const
                ).map((item) => {
                  const active = activeTab === 'mushaf' && mushafMode === item.id;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateAndClose(() => onNavigateMushafMode(item.id))}
                      className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer transition-colors text-start ${
                        active
                          ? 'bg-emerald-600/15 text-[#0F5E47] dark:bg-emerald-500/20 dark:text-emerald-200 border border-emerald-600/30'
                          : 'text-[#39423D] dark:text-[#C8D3CD] hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0 text-[#0F5E47] dark:text-emerald-300" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1.5">
                <p className="px-2 text-[11px] font-semibold uppercase tracking-wide text-[#0E7490] dark:text-cyan-300">
                  {copy.nav.hifz}
                </p>
                {(
                  [
                    { id: 'recall', label: copy.hifz.subTabRecall, icon: Volume2 },
                    { id: 'mutashabihat', label: copy.hifz.subTabMutashabihat, icon: Layers },
                  ] as const
                ).map((item) => {
                  const active = activeTab === 'hifz' && hifzSubTab === item.id;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateAndClose(() => onNavigateHifzSubTab(item.id))}
                      className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer transition-colors text-start ${
                        active
                          ? 'bg-cyan-600/15 text-[#0E7490] dark:bg-cyan-500/20 dark:text-cyan-200 border border-cyan-600/30'
                          : 'text-[#39423D] dark:text-[#C8D3CD] hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0 text-[#0E7490] dark:text-cyan-300" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1.5">
                <p className="px-2 text-[11px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                  {copy.nav.prayer}
                </p>
                <button
                  type="button"
                  onClick={() => navigateAndClose(() => onSelectTab('prayer'))}
                  className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer transition-colors text-start ${
                    activeTab === 'prayer'
                      ? 'bg-amber-600/15 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200 border border-amber-600/30'
                      : 'text-[#39423D] dark:text-[#C8D3CD] hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <Compass className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" />
                  <span>{copy.prayer.title}</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <p className="px-2 text-[11px] font-semibold uppercase tracking-wide text-violet-700 dark:text-violet-300">
                  {copy.nav.companion}
                </p>
                {(
                  [
                    { id: 'duas', label: copy.companion.tabDuas, icon: HandHeart },
                    { id: 'names', label: copy.companion.tabNames, icon: Sparkles },
                    { id: 'hadith', label: copy.companion.tabHadith, icon: ScrollText },
                    { id: 'zakat', label: copy.companion.tabZakat, icon: Calculator },
                  ] as const
                ).map((item) => {
                  const active = activeTab === 'companion' && companionMode === item.id;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateAndClose(() => onNavigateCompanionMode(item.id))}
                      className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer transition-colors text-start ${
                        active
                          ? 'bg-violet-600/15 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200 border border-violet-600/30'
                          : 'text-[#39423D] dark:text-[#C8D3CD] hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0 text-violet-700 dark:text-violet-300" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[#E5E2DA] dark:border-[#1E2B26] px-4 py-3 flex items-center justify-between gap-2 bg-white/70 dark:bg-[#0B1210]">
              <div className="inline-flex items-center rounded-xl border border-[#D8D3C5] dark:border-[#24352F] bg-white dark:bg-[#101A16] p-0.5">
                {LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLang(opt.code)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                      lang === opt.code
                        ? 'bg-gradient-to-r from-[#0F5E47] to-[#0E7490] text-white'
                        : 'text-[#54605A] dark:text-[#98A69F]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onToggleTheme}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8D3C5] dark:border-[#24352F] bg-white dark:bg-[#101A16] px-3 py-1.5 text-xs font-semibold text-[#141A17] dark:text-[#EDF2EF] cursor-pointer"
              >
                {isDark ? (
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-[#0F4C3A]" />
                )}
                <span>{isDark ? copy.nav.lightMode : copy.nav.darkMode}</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
