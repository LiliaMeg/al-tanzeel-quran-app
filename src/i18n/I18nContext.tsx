import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
} from 'react';
import { usePersistentState } from '../hooks/usePersistentState';
import { SurahSummary } from '../types/quran';
import { TajweedCategory } from '../utils/tajweed';

export type AppLanguage = 'ar' | 'en';

export interface AppCopy {
  nav: {
    home: string;
    mushaf: string;
    hifz: string;
    prayer: string;
    companion: string;
    lightMode: string;
    darkMode: string;
    switchToLight: string;
    switchToDark: string;
    languageLabel: string;
    signIn: string;
    signingIn: string;
    signOut: string;
    guestBadge: string;
    guestBannerTitle: string;
    guestBannerBody: string;
    resetProgress: string;
    resetConfirmTitle: string;
    resetConfirmBody: string;
    resetConfirmBtn: string;
    cancelBtn: string;
    syncingAccount: string;
    signInError: string;
    menuLabel: string;
    closeMenu: string;
    menuSectionsTitle: string;
    menuAllModules: string;
  };
  footer: {
    tagline: string;
    sourceNote: string;
  };
  home: {
    lunarCalendarFallback: string;
    nextPrefix: string;
    nextPrayerPrefix: string;
    heroHeadline: string;
    heroDescription: string;
    continueSurah: string;
    openReader: string;
    tajweedMushafPage: string;
    searchQuran: string;
    quickActionsTitle: string;
    quickActionsSub: string;
    qaMushafTitle: string;
    qaMushafSub: string;
    qaHifzTitle: string;
    qaHifzSub: string;
    qaMutashabihatTitle: string;
    qaMutashabihatSub: string;
    qaPrayerTitle: string;
    qaPrayerSub: string;
    qaDuasTitle: string;
    qaDuasSub: string;
    qaNamesTitle: string;
    qaNamesSub: string;
    qaHadithTitle: string;
    qaHadithSub: string;
    qaZakatTitle: string;
    qaZakatSub: string;
    qaSearchTitle: string;
    qaSearchSub: string;
    qaTajweedTitle: string;
    qaTajweedSub: string;
    statMastered: string;
    statMasteredSub: string;
    statBookmarks: string;
    statBookmarksSub: string;
    statNotes: string;
    statNotesSub: string;
    statPage: string;
    statPageSub: string;
    pageWord: string;
    dailyTitle: string;
    dailyFetching: string;
    anotherAyah: string;
    listen: string;
    readTafsir: string;
    openSurah: string;
    loadingVerse: string;
    bookmarkedVerses: string;
    directoryTitle: string;
    directorySub: string;
    filterPlaceholder: string;
    loadingSurahs: string;
    ayahsUnit: string;
    featuredFocus: Record<number, string>;
  };
  mushaf: {
    tabSurah: string;
    tabPage: string;
    tabTajweed: string;
    tabSearch: string;
  };
  reader: {
    surahsTab: string;
    juzsTab: string;
    findSurahPlaceholder: string;
    filterAll: string;
    filterMakki: string;
    filterMadani: string;
    juzLabel: string;
    loadingSurah: string;
    surahLoadError: string;
    surahLabel: string;
    versesLabel: string;
    playSurah: string;
    translationLabel: string;
    reciterLabel: string;
    tajweedOn: string;
    tajweedOff: string;
    wordByWordAll: string;
    transliteration: string;
    tajweedFilter: string;
    bismillahMeaning: string;
    play: string;
    words: string;
    tafsir: string;
    saved: string;
    save: string;
    note: string;
    loadingWords: string;
    personalNote: string;
    reflectionNoteFor: string;
    notePlaceholder: string;
    saveNote: string;
    cancel: string;
    showTranslation: string;
    hideTranslation: string;
  };
  pageView: {
    headerMetaPrefix: string;
    of604: string;
    title: string;
    tajweedOn: string;
    tajweedOff: string;
    go: string;
    next: string;
    prev: string;
    highlightRule: string;
    selectedVerse: string;
    listenAyah: string;
    readTafsir: string;
    renderingPage: string;
    unavailable: string;
    pageFoot: string;
    tapHint: string;
    selectSurah: string;
    verseTranslationLabel: string;
  };
  tajweedStudio: {
    kicker: string;
    title: string;
    subtitle: string;
    syncedBadge: string;
    allFamilies: string;
    applicationLabel: string;
    listen: string;
    openSurah: string;
    quizTitle: string;
    scoreLabel: string;
    questionOf: string;
    prevExample: string;
    nextExample: string;
    resetDrill: string;
    allRulesQuiz: string;
    correctFeedback: string;
    wrongFeedback: string;
    legendNames: Record<TajweedCategory, string>;
    rules: Record<
      TajweedCategory,
      {
        title: string;
        timing: string;
        letters: string;
        description: string;
        howToApply: string;
      }
    >;
    quizPrompts: Record<string, string>;
  };
  searchStudio: {
    kicker: string;
    title: string;
    subtitle: string;
    placeholder: string;
    searching: string;
    searchBtn: string;
    topicsLabel: string;
    searchingCount: string;
    showingResults: string;
    resultsFor: string;
    noMatches: string;
    matchedIn: string;
    play: string;
    tafsir: string;
    openReader: string;
    suggestedTopics: { label: string; query: string }[];
  };
  hifz: {
    subTabRecall: string;
    subTabMutashabihat: string;
    kicker: string;
    title: string;
    subtitle: string;
    rangeMastered: string;
    reVeilAll: string;
    surahLabel: string;
    fromAyah: string;
    toAyah: string;
    tajweedOn: string;
    tajweedOff: string;
    translationOn: string;
    translationOff: string;
    modeFirstWord: string;
    modeCloze: string;
    modeBlind: string;
    modeScramble: string;
    maskDensity: string;
    tajweedOnRevealed: string;
    preparingWorkspace: string;
    practiceAyah: string;
    listenCue: string;
    reshuffle: string;
    meaningCue: string;
    loadingTokens: string;
    reconstructedSequence: string;
    tapTilesHint: string;
    exactMatch: string;
    markMastered: string;
    tajweedVerification: string;
    orderDiffers: string;
    availableTiles: string;
    listen: string;
    veilVerse: string;
    revealVerse: string;
    blindPrompt: string;
    confidence: string;
    autoConfidenceHint: string;
    needsReview: string;
    familiar: string;
    mastered: string;
    ayahsUnit: string;
    typeWordPlaceholder: string;
    checkWord: string;
    hintReveal: string;
    correctWordFeedback: string;
    wrongWordFeedback: string;
    clickBlankPrompt: string;
    errorsCountLabel: string;
    hintsCountLabel: string;
    progressTitle: string;
    progressSubtitle: string;
    progressTotalLabel: string;
    progressLast30Label: string;
    progressTodayLabel: string;
    progressModeCumulative: string;
    progressModeDaily: string;
    progressTooltipCumulative: string;
    progressTooltipDaily: string;
    progressEmptyHint: string;
    progressSignInNote: string;
  };
  mutashabihat: {
    stats: string;
    title: string;
    subtitle: string;
    exploreMode: string;
    quizMode: string;
    randomPair: string;
    identifySurah: string;
    sessionScore: string;
    nextQuestion: string;
    loadingQuiz: string;
    oftenConfusedWith: string;
    spotlightPair: string;
    dismiss: string;
    inspectSurah: string;
    divergingWordsNote: string;
    loadingPairs: string;
    noEntries: string;
    prevPage: string;
    pageLabel: string;
    ofLabel: string;
    nextPage: string;
    primaryBadge: string;
    resemblesBadge: string;
    play: string;
    open: string;
  };
  prayer: {
    title: string;
    detectLocation: string;
    searchPlaceholder: string;
    searching: string;
    setCity: string;
    quickCities: string;
    calcMethod: string;
    asrLabel: string;
    dailySchedule: string;
    loadingTimes: string;
    nextPrefix: string;
    calculating: string;
    upcoming: string;
    qiblaTitle: string;
    qiblaSub: string;
    atKaabaFallback: string;
    faceBearingPrefix: string;
    faceBearingSuffix: string;
    trueNorthBearing: string;
    distanceToKaaba: string;
    kmUnit: string;
    loadingQibla: string;
    calendarTitle: string;
    todayPrefix: string;
    nextEventPrefix: string;
    ummAlQuraNote: string;
    myLocation: string;
    myCurrentLocation: string;
    geoUnsupported: string;
    geoDetecting: string;
    geoUnavailable: string;
    noCityFound: string;
    shafi: string;
    hanafi: string;
    prayers: Record<string, string>;
  };
  companion: {
    kicker: string;
    title: string;
    subtitle: string;
    tabDuas: string;
    tabNames: string;
    tabHadith: string;
    tabZakat: string;
    tasbihTitle: string;
    targetLabel: string;
    cyclesLabel: string;
    countDhikr: string;
    duaCategoriesTitle: string;
    loadingDuas: string;
    namesHeader: string;
    namesSearchPlaceholder: string;
    loadingNames: string;
    hadithSearchPlaceholder: string;
    searchBtn: string;
    loadingHadith: string;
    hadithPrefix: string;
    prevPage: string;
    pageLabel: string;
    ofLabel: string;
    nextPage: string;
    zakatTitle: string;
    zakatSub: string;
    currency: string;
    cash: string;
    goldGrams: string;
    silverGrams: string;
    stocks: string;
    businessGoods: string;
    otherInvestments: string;
    liabilities: string;
    nisabStandard: string;
    nisabGoldOption: string;
    nisabSilverOption: string;
    calculating: string;
    calculateBtn: string;
    assessmentTitle: string;
    zakatPrompt: string;
    zakatDue: string;
    aboveNisab: string;
    belowNisab: string;
    grossWealth: string;
    goldValue: string;
    silverValue: string;
    netWealth: string;
    nisabLabel: string;
    goldPerGram: string;
    silverPerGram: string;
    zakatAboveNote: string;
    zakatBelowNote: string;
    zakatError: string;
    duaPrefix: string;
  };
  tafsir: {
    kickerPrefix: string;
    loading: string;
  };
  audio: {
    fullSurah: string;
    ayahLabel: string;
    unavailable: string;
    unablePlay: string;
    repeatTitle: string;
    speedTitle: string;
  };
}

const COPY_AR: AppCopy = {
  nav: {
    home: 'الرئيسية',
    mushaf: 'المصحف',
    hifz: 'مختبر الحفظ',
    prayer: 'الصلاة والقبلة',
    companion: 'الرفيق',
    lightMode: 'الوضع النهاري',
    darkMode: 'الوضع الليلي',
    switchToLight: 'التبديل إلى الوضع النهاري',
    switchToDark: 'التبديل إلى الوضع الليلي',
    languageLabel: 'تغيير لغة التطبيق',
    signIn: 'تسجيل الدخول',
    signingIn: 'جارٍ الدخول...',
    signOut: 'تسجيل الخروج',
    guestBadge: 'حساب زائر جديد',
    guestBannerTitle: 'تقدّمك محفوظ لكل مستخدم بشكل مستقل',
    guestBannerBody:
      'أنت الآن تستخدم التطبيق كبداية جديدة تماماً. سجّل الدخول بحسابك لحفظ صفحة المصحف، آيات الحفظ المتقنة، العلامات والملاحظات في حسابك الخاص دون أي تداخل مع مستخدمين آخرين.',
    resetProgress: 'إعادة ضبط تقدّمي',
    resetConfirmTitle: 'تصفير التقدّم الشخصي؟',
    resetConfirmBody: 'سيتم إرجاع صفحة المصحف إلى 1 ومسح العلامات والملاحظات وسجل الحفظ الخاص بحسابك فقط.',
    resetConfirmBtn: 'نعم، ابدأ من جديد',
    cancelBtn: 'إلغاء',
    syncingAccount: 'جارٍ مزامنة بيانات حسابك...',
    signInError: 'تعذر تسجيل الدخول حالياً. تأكد من السماح بالنوافذ المنبثقة وحاول مجدداً.',
    menuLabel: 'القائمة',
    closeMenu: 'إغلاق القائمة',
    menuSectionsTitle: 'قائمة التنقّل',
    menuAllModules: 'انتقل مباشرة إلى أي قسم أو أداة',
  },
  footer: {
    tagline: 'مصحف متكامل، حفظ، تجويد، ورفيق المسلم اليومي',
    sourceNote: 'القرآن الكريم، التجويد، التفسير، التلاوات، الحديث، المواقيت والزكاة',
  },
  home: {
    lunarCalendarFallback: 'التقويم الهجري القمري',
    nextPrefix: 'المناسبة القادمة:',
    nextPrayerPrefix: 'الصلاة القادمة:',
    heroHeadline: 'منصتك الشاملة للمصحف، التجويد، الحفظ وعباداتك اليومية.',
    heroDescription:
      'انتقل بنقرة واحدة إلى المصحف المجود من 604 صفحة، معاني الكلمات، التفسير الموثوق، تمارين الحفظ النشط، مقارنة المتشابهات، مواقيت الصلاة، القبلة، الأذكار، أسماء الله الحسنى، الحديث والزكاة.',
    continueSurah: 'متابعة سورة',
    openReader: 'فتح قارئ السور',
    tajweedMushafPage: 'مصحف التجويد · صفحة',
    searchQuran: 'البحث في القرآن',
    quickActionsTitle: 'اختصارات سريعة',
    quickActionsSub: 'انتقل مباشرة إلى أي قسم',
    qaMushafTitle: 'مصحف 15 سطراً',
    qaMushafSub: '604 صفحة بالتجويد',
    qaHifzTitle: 'مراجعة الحفظ',
    qaHifzSub: 'إخفاء وترتيب الكلمات',
    qaMutashabihatTitle: 'المتشابهات',
    qaMutashabihatSub: 'مقارنة الآيات المتشابهة',
    qaPrayerTitle: 'الصلاة والقبلة',
    qaPrayerSub: 'المواقيت واتجاه الكعبة',
    qaDuasTitle: 'الأذكار والتسبيح',
    qaDuasSub: '27 باباً من الأدعية',
    qaNamesTitle: 'أسماء الله الحسنى',
    qaNamesSub: '99 اسماً ومعانيها',
    qaHadithTitle: 'كتب الحديث',
    qaHadithSub: 'البخاري ومسلم وغيرها',
    qaZakatTitle: 'حاسبة الزكاة',
    qaZakatSub: 'نصاب الذهب والفضة المباشر',
    qaSearchTitle: 'بحث الآيات',
    qaSearchSub: 'بحث عربي وإنجليزي',
    qaTajweedTitle: 'دليل التجويد',
    qaTajweedSub: 'الأحكام والأمثلة والتدريب',
    statMastered: 'آيات متقنة',
    statMasteredSub: 'مسجلة في مختبر الحفظ',
    statBookmarks: 'العلامات المرجعية',
    statBookmarksSub: 'عودة سريعة للآيات',
    statNotes: 'خواطر وتأملات',
    statNotesSub: 'محفوظة محلياً في المتصفح',
    statPage: 'علامة المصحف',
    statPageSub: 'مصحف المدينة المنورة · 604 صفحة',
    pageWord: 'صفحة',
    dailyTitle: 'آية للتدبر اليومي',
    dailyFetching: 'جارٍ جلب الآية...',
    anotherAyah: 'آية أخرى',
    listen: 'استماع',
    readTafsir: 'قراءة التفسير',
    openSurah: 'فتح السورة',
    loadingVerse: 'جارٍ تحميل آية التدبر...',
    bookmarkedVerses: 'الآيات المحفوظة',
    directoryTitle: 'فهرس السور السريع',
    directorySub: 'اضغط على أي سورة لفتحها مباشرة في المصحف',
    filterPlaceholder: 'ابحث باسم السورة أو رقمها...',
    loadingSurahs: 'جارٍ تحميل الـ 114 سورة...',
    ayahsUnit: 'آية',
    featuredFocus: {
      1: 'أم الكتاب والفاتحة',
      2: 'آية الكرسي والهداية',
      18: 'نور الجمعة والكهف',
      36: 'قلب القرآن الكريم',
      55: 'آلاء الرحمن والرحمة',
      67: 'المانعة والوقاية الليلية',
    },
  },
  mushaf: {
    tabSurah: 'دراسة السورة وكلمة بكلمة',
    tabPage: 'مصحف التجويد 15 سطراً',
    tabTajweed: 'أحكام التجويد والتدريب',
    tabSearch: 'البحث في القرآن',
  },
  reader: {
    surahsTab: '114 سورة',
    juzsTab: '30 جزءاً',
    findSurahPlaceholder: 'ابحث عن سورة...',
    filterAll: 'الكل',
    filterMakki: 'مكية',
    filterMadani: 'مدنية',
    juzLabel: 'الجزء',
    loadingSurah: 'جارٍ تحميل السورة',
    surahLoadError: 'تعذر تحميل السورة.',
    surahLabel: 'سورة',
    versesLabel: 'آية',
    playSurah: 'تشغيل السورة',
    translationLabel: 'الترجمة',
    reciterLabel: 'القارئ',
    tajweedOn: 'التجويد الملون: مفعّل',
    tajweedOff: 'التجويد الملون: متوقف',
    wordByWordAll: 'كلمة بكلمة للجميع',
    transliteration: 'النطق اللاتيني',
    tajweedFilter: 'تصفية أحكام التجويد:',
    bismillahMeaning: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    play: 'تشغيل',
    words: 'الكلمات',
    tafsir: 'التفسير',
    saved: 'محفوظة',
    save: 'حفظ',
    note: 'ملاحظة',
    loadingWords: 'جارٍ تحميل تحليل الكلمات...',
    personalNote: 'ملاحظة شخصية:',
    reflectionNoteFor: 'ملاحظة تدبر للآية',
    notePlaceholder: 'اكتب تدبرك أو تنبيهاً تجويدياً أو فائدة...',
    saveNote: 'حفظ الملاحظة',
    cancel: 'إلغاء',
    showTranslation: 'إظهار الترجمة',
    hideTranslation: 'إخفاء الترجمة',
  },
  pageView: {
    headerMetaPrefix: 'مصحف المدينة المنورة · صفحة',
    of604: 'من 604',
    title: 'المصحف المجود ذو 15 سطراً',
    tajweedOn: 'التجويد الملون: مفعّل',
    tajweedOff: 'التجويد الملون: متوقف',
    go: 'انتقال',
    next: 'التالية',
    prev: 'السابقة',
    highlightRule: 'تمييز حكم التجويد:',
    selectedVerse: 'الآية المحددة:',
    listenAyah: 'استماع للآية',
    readTafsir: 'قراءة التفسير',
    renderingPage: 'جارٍ عرض صفحة المصحف',
    unavailable: 'صفحة المصحف غير متاحة حالياً.',
    pageFoot: 'صفحة',
    tapHint: 'اضغط على أي آية للاستماع أو قراءة التفسير',
    selectSurah: 'السورة:',
    verseTranslationLabel: 'الترجمة:',
  },
  tajweedStudio: {
    kicker: 'أَحْكَامُ التَّجْوِيد · الدَّلِيلُ التَّفَاعُلِيُّ الْمُلَوَّن',
    title: 'أحكام التجويد والتدريب العملي',
    subtitle:
      'أتقن عائلات أحكام التجويد السبعة المعتمدة في المصحف الملون، استعرض الآيات القرآنية الحقيقية واستمع للقراء واختبر معرفتك.',
    syncedBadge: 'متزامن مع المصحف وقارئ السور',
    allFamilies: 'جميع الأحكام السبعة',
    applicationLabel: 'طريقة الأداء: ',
    listen: 'استماع',
    openSurah: 'فتح السورة',
    quizTitle: 'اختبار تمييز أحكام التجويد والتدريب العملي',
    scoreLabel: 'النتيجة:',
    questionOf: 'السؤال {n} من {total}',
    prevExample: 'السابق',
    nextExample: 'المثال التالي',
    resetDrill: 'إعادة التمرين',
    allRulesQuiz: 'كل الأحكام (21)',
    correctFeedback: 'أحسنت! إجابة صحيحة:',
    wrongFeedback: 'إجابة غير صحيحة — الحكم الصحيح هو:',
    legendNames: {
      ghunnah: 'الغُنّة',
      idgham: 'الإدغام',
      ikhfa: 'الإخفاء',
      iqlab: 'الإقلاب',
      qalqalah: 'القلقلة',
      madd: 'المدود',
      silent: 'صامت / وصل',
    },
    rules: {
      ghunnah: {
        title: 'الغُنّة (صوت الخيشوم)',
        timing: 'حركتان',
        letters: 'نّ · مّ (النون والميم المشددتان)',
        description:
          'صوت أغنّ يخرج من الخيشوم عند النطق بالنون أو الميم المشددتين.',
        howToApply:
          'أبقِ صوت الغنة الخيشومي بمقدار حركتين بسلاسة دون تكلّف أو مبالغة.',
      },
      qalqalah: {
        title: 'القلقلة (اضطراب المخرج)',
        timing: 'نبرة واضحة',
        letters: 'ق · ط · ب · ج · د (قُطْبُ جَدّ)',
        description:
          'اضطراب المخرج عند النطق بأحد حروف القلقلة الخمسة حال سكونه أو الوقف عليه.',
        howToApply:
          'افصل المخرج بسرعة ليخرج صدىً طبيعياً؛ صغرى وسط الكلمة وكبرى عند الوقف.',
      },
      ikhfa: {
        title: 'الإخفاء الحقيقي والشفوي',
        timing: 'حركتان مع الغنة',
        letters: '15 حرفاً بعد النون الساكنة/التنوين · الباء بعد الميم الساكنة',
        description:
          'حالة وسطى بين الإظهار والإدغام، عارية من التشديد مع بقاء الغنة بمقدار حركتين.',
        howToApply:
          'هيّئ اللسان قرب مخرج الحرف التالي مع تمرير الغنة من الخيشوم بسلاسة.',
      },
      idgham: {
        title: 'الإدغام (بغنة وبغير غنة)',
        timing: 'حركتان (بغنة) / بدون غنة (ل ر)',
        letters: 'ي · ر · م · ل · و · ن (يَرْمَلُون)',
        description:
          'إدخال النون الساكنة أو التنوين في الحرف التالي من حروف يرملون؛ بغنة مع (ينمو) وبلا غنة مع (ل ر).',
        howToApply:
          'تجاوز طرف اللسان للنون وانتقل مباشرة للحرف الثاني مشدداً مع الغنة عند ينمو.',
      },
      iqlab: {
        title: 'الإقلاب (قلب النون ميماً)',
        timing: 'حركتان',
        letters: 'النون الساكنة أو التنوين قبل الباء (ب)',
        description:
          'عند التقاء النون الساكنة أو التنوين بحرف الباء تُقلب النون ميماً مخفاة مع غنة.',
        howToApply:
          'أطبق الشفتين برفق على ميم مخفاة لحركتين قبل النطق بالباء.',
      },
      madd: {
        title: 'أحكام المدّ (إطالة الصوت)',
        timing: '2 أو 4–5 أو 6 حركات',
        letters: 'ا · و · ي (حروف المد الثلاثة)',
        description:
          'إطالة الصوت بحرف المد؛ حركتان للمد الطبيعي، 4–5 حركات للواجب والجائز، و6 حركات للمد اللازم.',
        howToApply:
          'حافظ على استقرار الصوت واتزان زمن الحركات دون تقطيع للنفس.',
      },
      silent: {
        title: 'همزة الوصل واللام الشمسية',
        timing: 'تسقط وصلاً',
        letters: 'ٱ (همزة الوصل) · ال الشمسية',
        description:
          'الأحرف المظللة بالرمادي لا تُلفظ في درج الكلام بل يُوصل ما قبلها بما بعدها مباشرة.',
        howToApply:
          'تجاوز همزة الوصل وصلاً واللام الشمسية وانتقل مباشرة إلى الحرف المشدد.',
      },
    },
    quizPrompts: {
      q_ghunnah_1: 'حدّد الحكم التجويدي الملوّن بالأخضر الزمردي على النون المشددة (نَّ):',
      q_ghunnah_2: 'حدّد الحكم التجويدي الملوّن بالأخضر على النون المشددة في (إِنَّا):',
      q_ghunnah_3: 'حدّد الحكم التجويدي الملوّن بالأخضر على الميم المشددة في (حَمَّالَةَ):',
      q_qalqalah_1: 'حدّد الحكم التجويدي الملوّن بالعنبري على الدال الموقوف عليها (دٌ):',
      q_qalqalah_2: 'حدّد الحكم التجويدي الملوّن بالعنبري على الدال الساكنة في (يَلِدْ / يُولَدْ):',
      q_qalqalah_3: 'حدّد الحكم التجويدي الملوّن بالعنبري على القاف عند الوقف (قِ):',
      q_ikhfa_1: 'حدّد الحكم الملوّن بالأزرق السماوي عند النون الساكنة قبل الشين (ن شَ):',
      q_ikhfa_2: 'حدّد الحكم الملوّن بالأزرق السماوي عند النون الساكنة قبل الصاد (ن صَ):',
      q_ikhfa_3: 'حدّد الحكم الشفوي الملوّن بالأزرق عند الميم الساكنة قبل الباء (م بِ):',
      q_idgham_1: 'حدّد الحكم الملوّن بالتركوازي عند التقاء التنوين بالميم (رٌ مِّ):',
      q_idgham_2: 'حدّد الحكم الملوّن عند التقاء التنوين باللام بغير غنة (لٌ لِّ):',
      q_idgham_3: 'حدّد الحكم الملوّن بالتركوازي عند التقاء التنوين بالواو (بٍ وَ):',
      q_iqlab_1: 'حدّد الحكم الملوّن بالنيلي عند النون الساكنة قبل الباء (نۢبَ):',
      q_iqlab_2: 'حدّد الحكم الملوّن بالنيلي في قوله تعالى (مِنۢ بَعْدِ):',
      q_iqlab_3: 'حدّد الحكم الملوّن بالنيلي عند التنوين قبل الباء (ۢا بِ):',
      q_madd_1: 'حدّد حكم المدّ اللازم الملوّن بالوردي القاني على الألف (آ):',
      q_madd_2: 'حدّد حكم المدّ الواجب المتصل الملوّن بالأحمر على (جَآءَ):',
      q_madd_3: 'حدّد حكم المدّ اللازم الكلمي المثقل الملوّن على (ٱلصَّآخَّةُ):',
      q_silent_1: 'حدّد حكم الأحرف الرمادية الساقطة في الوصل (ٱ و اللام الشمسية):',
      q_silent_2: 'حدّد حكم همزة الوصل واللام الشمسية المظللة بالرمادي في (ٱلدِّينِ):',
      q_silent_3: 'حدّد حكم همزة الوصل والألف الفارقة الرمادية في (كَفَرُوا۟):',
    },
  },
  searchStudio: {
    kicker: '6,236 آية · فهرس البحث القرآني الشامل',
    title: 'البحث في القرآن الكريم',
    subtitle: 'ابحث في النص القرآني العربي، الكلمات، والترجمات في آن واحد.',
    placeholder: 'اكتب كلمة قرآنية أو مفهوماً أو جذراً...',
    searching: 'جارٍ البحث...',
    searchBtn: 'بحث',
    topicsLabel: 'مواضيع مقترحة:',
    searchingCount: 'جارٍ البحث في 6,236 آية...',
    showingResults: 'عرض',
    resultsFor: 'نتيجة لـ',
    noMatches: 'لم يتم العثور على آيات مطابقة لـ',
    matchedIn: 'مطابقة في:',
    play: 'تشغيل',
    tafsir: 'التفسير',
    openReader: 'فتح في القارئ',
    suggestedTopics: [
      { label: 'الرحمة', query: 'الرحمة' },
      { label: 'الصبر', query: 'الصبر' },
      { label: 'العلم', query: 'العلم' },
      { label: 'النور', query: 'النور' },
      { label: 'الشكر', query: 'الشكر' },
      { label: 'الهدى', query: 'الهدى' },
      { label: 'القلب', query: 'القلب' },
      { label: 'السلام', query: 'السلام' },
    ],
  },
  hifz: {
    subTabRecall: 'مختبر الحفظ والاسترجاع',
    subTabMutashabihat: 'مقارنة المتشابهات',
    kicker: 'الحفظ النشط والاستظهار بالتجويد',
    title: 'مختبر الحفظ والاسترجاع',
    subtitle:
      'أخفِ الكلمات أو الآيات كاملة، راجع بالتجويد الملون عند الكشف، رتب الكلمات، وتابع إتقانك.',
    rangeMastered: 'المتقَن في النطاق:',
    reVeilAll: 'إخفاء الكل',
    surahLabel: 'السورة',
    fromAyah: 'من الآية',
    toAyah: 'إلى الآية',
    tajweedOn: 'التجويد الملون: مفعّل',
    tajweedOff: 'التجويد الملون: متوقف',
    translationOn: 'الترجمة ظاهرة',
    translationOff: 'الترجمة مخفية',
    modeFirstWord: 'أول كلمة فقط',
    modeCloze: 'ملء الفراغات',
    modeBlind: 'تسميع غيبي كامل',
    modeScramble: 'ترتيب الكلمات',
    maskDensity: 'نسبة الإخفاء:',
    tajweedOnRevealed: 'التجويد على الآيات المكشوفة:',
    preparingWorkspace: 'جارٍ تجهيز مساحة الحفظ...',
    practiceAyah: 'آية التدريب',
    listenCue: 'استماع',
    reshuffle: 'إعادة خلط',
    meaningCue: 'تلميح المعنى:',
    loadingTokens: 'جارٍ تحميل كلمات الآية...',
    reconstructedSequence: 'الترتيب الذي كونته (اضغط على الكلمة لإزالتها)',
    tapTilesHint: 'اضغط على بطاقات الكلمات أدناه بالترتيب الصحيح...',
    exactMatch: 'تطابق تام — تم ترتيب الآية بشكل صحيح.',
    markMastered: 'تحديد كمتقنة',
    tajweedVerification: 'التحقق بالتجويد الملون',
    orderDiffers: 'الترتيب يختلف عن الآية — اضغط على البطاقات الوردية أعلاه للتعديل.',
    availableTiles: 'بطاقات الكلمات المتاحة',
    listen: 'استماع',
    veilVerse: 'إخفاء الآية',
    revealVerse: 'كشف الآية',
    blindPrompt: 'سمّع الآية {key} غيباً — اضغط هنا لكشف النص القرآني',
    confidence: 'مستوى الإتقان:',
    autoConfidenceHint: '(يُحتسب تلقائياً حسب الدقة ويمكنك تعديله)',
    needsReview: 'يحتاج مراجعة',
    familiar: 'مألوف',
    mastered: 'متقَن',
    ayahsUnit: 'آية',
    typeWordPlaceholder: 'اكتب الكلمة الناقصة بالعربية...',
    checkWord: 'تحقق',
    hintReveal: 'كشف الكلمة',
    correctWordFeedback: 'إجابة صحيحة',
    wrongWordFeedback: 'الكلمة غير مطابقة، حاول مجدداً',
    clickBlankPrompt: 'اضغط على أي فراغ مخفي لإدخال الكلمة والتحقق من حفظك',
    errorsCountLabel: 'الأخطاء:',
    hintsCountLabel: 'كشف:',
    progressTitle: 'تقدّم الحفظ',
    progressSubtitle: 'تتبّع عدد الآيات المحفوظة خلال آخر 30 يوماً',
    progressTotalLabel: 'إجمالي المحفوظ',
    progressLast30Label: 'خلال 30 يوماً',
    progressTodayLabel: 'اليوم',
    progressModeCumulative: 'التراكمي',
    progressModeDaily: 'اليومي',
    progressTooltipCumulative: 'إجمالي الآيات المحفوظة',
    progressTooltipDaily: 'آيات محفوظة في هذا اليوم',
    progressEmptyHint: 'قيّم الآيات كـ «متقَن» أثناء التدريب لمشاهدة منحنى آخر 30 يوماً.',
    progressSignInNote: 'سجّل الدخول لحفظ سجل الثلاثين يوماً ومزامنته عبر أجهزتك.',
  },
  mutashabihat: {
    stats: '1,211 موضعاً · 2,389 آية متشابهة · 81 سورة',
    title: 'مختبر تمييز المتشابهات القرآنية',
    subtitle:
      'يساعد هذا المختبر الحفّاظ على ضبط الفروق الدقيقة بين الآيات المتشابهة عبر تظليل الكلمات الفارقة واختبارات التمييز.',
    exploreMode: 'استعراض الفروق اللفظية',
    quizMode: 'اختبار المتشابهات',
    randomPair: 'زوج متشابه عشوائي',
    identifySurah: 'حدّد السورة الصحيحة للآية',
    sessionScore: 'نتيجة الجلسة:',
    nextQuestion: 'السؤال التالي',
    loadingQuiz: 'جارٍ تحميل سؤال المتشابهات...',
    oftenConfusedWith: 'تُشتبه غالباً مع',
    spotlightPair: 'نموذج للمقارنة',
    dismiss: 'إغلاق',
    inspectSurah: 'استعراض سورة',
    divergingWordsNote: 'الكلمات المظللة تختلف بين الآيتين',
    loadingPairs: 'جارٍ تحميل الآيات المتشابهة...',
    noEntries: 'لا توجد متشابهات مسجلة لهذه السورة.',
    prevPage: 'الصفحة السابقة',
    pageLabel: 'صفحة',
    ofLabel: 'من',
    nextPage: 'الصفحة التالية',
    primaryBadge: 'الآية الأصلية',
    resemblesBadge: 'تشبهها في',
    play: 'استماع',
    open: 'فتح',
  },
  prayer: {
    title: 'مواقيت الصلاة، اتجاه القبلة والتقويم الهجري',
    detectLocation: 'تحديد موقعي تلقائياً',
    searchPlaceholder: 'ابحث عن أي مدينة (مثل: سيدي بلعباس، وهران، مكة، القاهرة)...',
    searching: 'جارٍ البحث...',
    setCity: 'تعيين المدينة',
    quickCities: 'مدن سريعة:',
    calcMethod: 'طريقة الحساب',
    asrLabel: 'العصر',
    dailySchedule: 'جدول الصلوات اليومي',
    loadingTimes: 'جارٍ حساب المواقيت...',
    nextPrefix: 'الصلاة القادمة:',
    calculating: 'جارٍ حساب المواقيت الفلكية...',
    upcoming: '· القادمة',
    qiblaTitle: 'اتجاه القبلة الشريفة',
    qiblaSub: 'الزاوية باتجاه عقارب الساعة من الشمال الحقيقي (°0) نحو الكعبة',
    atKaabaFallback: 'أنت الآن في المسجد الحرام بمكة المكرمة.',
    faceBearingPrefix: 'اتجه بزاوية',
    faceBearingSuffix: 'من الشمال الحقيقي',
    trueNorthBearing: 'الزاوية من الشمال',
    distanceToKaaba: 'المسافة إلى الكعبة',
    kmUnit: 'كم',
    loadingQibla: 'جارٍ حساب اتجاه القبلة...',
    calendarTitle: 'التقويم الهجري والمناسبات الإسلامية',
    todayPrefix: 'اليوم:',
    nextEventPrefix: 'المناسبة القادمة:',
    ummAlQuraNote: 'تقويم أم القرى (قد تختلف الرؤية الهلالية ±1–2 يوم)',
    myLocation: 'موقعي',
    myCurrentLocation: 'موقعي الحالي',
    geoUnsupported: 'تحديد الموقع الجغرافي غير مدعوم في هذا المتصفح.',
    geoDetecting: 'جارٍ تحديد إحداثيات موقعك...',
    geoUnavailable: 'تعذر الوصول للموقع تلقائياً. ابحث عن مدينتك أدناه.',
    noCityFound: 'لم يتم العثور على مدينة باسم',
    shafi: 'جمهور (شافعي/مالكي)',
    hanafi: 'حنفي',
    prayers: {
      imsak: 'الإمساك',
      fajr: 'الفجر',
      sunrise: 'الشروق',
      dhuhr: 'الظهر',
      asr: 'العصر',
      maghrib: 'المغرب',
      isha: 'العشاء',
    },
  },
  companion: {
    kicker: 'عباداتك اليومية · العلم · الزكاة',
    title: 'أدوات الرفيق الإسلامي',
    subtitle: 'الأذكار الصحيحة والمسبحة، أسماء الله الحسنى، دواوين الحديث، وحاسبة الزكاة المباشرة.',
    tabDuas: 'الأذكار والتسبيح',
    tabNames: 'أسماء الله الحسنى',
    tabHadith: 'الحديث الشريف',
    tabZakat: 'حاسبة الزكاة',
    tasbihTitle: 'المسبحة الإلكترونية',
    targetLabel: 'الهدف:',
    cyclesLabel: 'الدورات:',
    countDhikr: 'تسبيح +1',
    duaCategoriesTitle: '27 باباً من الأذكار والأدعية',
    loadingDuas: 'جارٍ تحميل الأدعية...',
    namesHeader: 'أسماء الله الحسنى — 99 اسماً مباركاً',
    namesSearchPlaceholder: 'ابحث عن اسم أو معنى...',
    loadingNames: 'جارٍ تحميل أسماء الله الحسنى...',
    hadithSearchPlaceholder: 'ابحث في الأحاديث...',
    searchBtn: 'بحث',
    loadingHadith: 'جارٍ تحميل الأحاديث النبوية...',
    hadithPrefix: 'حديث رقم',
    prevPage: 'الصفحة السابقة',
    pageLabel: 'صفحة',
    ofLabel: 'من',
    nextPage: 'الصفحة التالية',
    zakatTitle: 'حاسبة الزكاة المباشرة',
    zakatSub: 'تجلب أسعار الذهب والفضة الفورية تلقائياً لحساب النصاب',
    currency: 'العملة',
    cash: 'السيولة النقدية والأرصدة البنكية',
    goldGrams: 'الذهب المملوك (بالغرام)',
    silverGrams: 'الفضة المملوكة (بالغرام)',
    stocks: 'الأسهم والاستثمارات المتداولة',
    businessGoods: 'عروض التجارة والبضائع',
    otherInvestments: 'مدخرات واستثمارات أخرى',
    liabilities: 'الديون والالتزامات الحالة',
    nisabStandard: 'معيار النصاب المعتمد',
    nisabGoldOption: 'نصاب الذهب (85 غراماً)',
    nisabSilverOption: 'نصاب الفضة (595 غراماً)',
    calculating: 'جارٍ الحساب...',
    calculateBtn: 'احسب الزكاة المستحقة',
    assessmentTitle: 'نتيجة تقييم الزكاة',
    zakatPrompt: 'أدخل ممتلكاتك واضغط على احسب لمقارنتها بنصاب الذهب والفضة الفوري.',
    zakatDue: 'الزكاة المستحقة',
    aboveNisab: 'بلغ المال النصاب — تجب فيه الزكاة',
    belowNisab: 'أقل من النصاب — لا زكاة واجبة حالياً',
    grossWealth: 'إجمالي الأصول الزكوية',
    goldValue: 'قيمة الذهب',
    silverValue: 'قيمة الفضة',
    netWealth: 'صافي الوعاء الزكوي',
    nisabLabel: 'قيمة النصاب',
    goldPerGram: 'سعر غرام الذهب',
    silverPerGram: 'سعر غرام الفضة',
    zakatAboveNote: 'تجب زكاة المال بنسبة 2.5٪ على هذا الوعاء إذا بلغ النصاب وحال عليه الحول الهجري الكامل.',
    zakatBelowNote: 'صافي الوعاء الزكوي دون قيمة النصاب المحددة حالياً، فلا تجب فيه الزكاة.',
    zakatError: 'تعذر حساب الزكاة حالياً. يرجى المحاولة لاحقاً.',
    duaPrefix: 'الدعاء',
  },
  tafsir: {
    kickerPrefix: 'التفسير المعتمد',
    loading: 'جارٍ تحميل التفسير...',
  },
  audio: {
    fullSurah: 'السورة كاملة',
    ayahLabel: 'الآية',
    unavailable: 'تعذر تشغيل الصوت لهذا القارئ.',
    unablePlay: 'تعذر تشغيل البث الصوتي.',
    repeatTitle: 'تكرار الآية للحفظ',
    speedTitle: 'سرعة التلاوة',
  },
};

const COPY_EN: AppCopy = {
  nav: {
    home: 'Home',
    mushaf: 'Mushaf',
    hifz: 'Hifz Lab',
    prayer: 'Prayer & Qibla',
    companion: 'Companion',
    lightMode: 'Light Mode',
    darkMode: 'Dark Mode',
    switchToLight: 'Switch to light mode',
    switchToDark: 'Switch to dark mode',
    languageLabel: 'Change application language',
    signIn: 'Sign In',
    signingIn: 'Signing in...',
    signOut: 'Sign Out',
    guestBadge: 'Fresh Guest',
    guestBannerTitle: 'Private Per-User Progress',
    guestBannerBody:
      'You are starting from a clean slate. Sign in with your account to save your Mushaf bookmark, Hifz mastery, bookmarks, and notes privately to your own profile — completely isolated from other users.',
    resetProgress: 'Reset My Progress',
    resetConfirmTitle: 'Reset your progress?',
    resetConfirmBody: 'This will reset your Mushaf page to 1 and clear only your account bookmarks, notes, and Hifz records.',
    resetConfirmBtn: 'Reset Progress',
    cancelBtn: 'Cancel',
    syncingAccount: 'Syncing your account...',
    signInError: 'Unable to sign in right now. Please allow popups and try again.',
    menuLabel: 'Menu',
    closeMenu: 'Close menu',
    menuSectionsTitle: 'Navigation Menu',
    menuAllModules: 'Jump directly to any section or tool',
  },
  footer: {
    tagline: 'Complete Quranic Mushaf, Hifz & Islamic Companion',
    sourceNote: 'Quran, Tajweed, Tafsir, Audio, Hadith, Prayer & Zakat via UmmahAPI',
  },
  home: {
    lunarCalendarFallback: 'Islamic Lunar Calendar',
    nextPrefix: 'Next:',
    nextPrayerPrefix: 'Next Prayer:',
    heroHeadline: 'Your complete Mushaf, Hifz, and daily worship studio.',
    heroDescription:
      'Launch any Quranic study or worship tool in a single click: 604-page color-coded Tajweed Mushaf, word-by-word meanings, classical Tafsir, Hifz active recall, Mutashabihat comparison, Prayer Times, Qibla, Duas, 99 Names, Hadith, and Zakat.',
    continueSurah: 'Continue',
    openReader: 'Open Surah Reader',
    tajweedMushafPage: 'Tajweed Mushaf · Page',
    searchQuran: 'Search Quran',
    quickActionsTitle: 'Quick Action Buttons',
    quickActionsSub: 'Jump directly into any module',
    qaMushafTitle: '15-Line Mushaf',
    qaMushafSub: '604 Tajweed pages',
    qaHifzTitle: 'Hifz Recall',
    qaHifzSub: 'Cloze & word scramble',
    qaMutashabihatTitle: 'Mutashabihat',
    qaMutashabihatSub: 'Similar-verse diffs',
    qaPrayerTitle: 'Prayer & Qibla',
    qaPrayerSub: 'Times & Kaaba bearing',
    qaDuasTitle: 'Duas & Tasbih',
    qaDuasSub: '27 Adhkar categories',
    qaNamesTitle: '99 Names',
    qaNamesSub: 'Al-Asma-ul-Husna',
    qaHadithTitle: 'Hadith Books',
    qaHadithSub: 'Bukhari, Muslim & more',
    qaZakatTitle: 'Zakat Calculator',
    qaZakatSub: 'Live gold/silver Nisab',
    qaSearchTitle: 'Search Verses',
    qaSearchSub: 'Arabic & English query',
    qaTajweedTitle: 'Tajweed Atlas',
    qaTajweedSub: 'Rules, examples & quiz',
    statMastered: 'Verses Mastered',
    statMasteredSub: 'Tracked in Hifz Lab',
    statBookmarks: 'Saved Bookmarks',
    statBookmarksSub: 'Quick return verses',
    statNotes: 'Reflection Notes',
    statNotesSub: 'Stored locally in browser',
    statPage: 'Mushaf Bookmark',
    statPageSub: '604-page Madani script',
    pageWord: 'Page',
    dailyTitle: 'Ayah for Contemplation',
    dailyFetching: 'Fetching verse from UmmahAPI',
    anotherAyah: 'Another Ayah',
    listen: 'Listen',
    readTafsir: 'Read Tafsir',
    openSurah: 'Open Surah',
    loadingVerse: 'Loading reflection verse...',
    bookmarkedVerses: 'Bookmarked Verses',
    directoryTitle: 'Surah Quick-Jump Directory',
    directorySub: 'Tap any surah button to open immediately in the Mushaf',
    filterPlaceholder: 'Filter surah name or number...',
    loadingSurahs: 'Loading all 114 surahs...',
    ayahsUnit: 'ayahs',
    featuredFocus: {
      1: 'Opening Prayer',
      2: 'Al-Kursi & Guidance',
      18: 'Friday Illumination',
      36: 'Heart of the Quran',
      55: 'Mercy & Creation',
      67: 'Nightly Protection',
    },
  },
  mushaf: {
    tabSurah: 'Surah Study & Word-by-Word',
    tabPage: '15-Line Tajweed Mushaf',
    tabTajweed: 'Tajweed Rules & Practice',
    tabSearch: 'Search Quran',
  },
  reader: {
    surahsTab: '114 Surahs',
    juzsTab: '30 Juzs',
    findSurahPlaceholder: 'Find surah...',
    filterAll: 'All',
    filterMakki: 'Makki',
    filterMadani: 'Madani',
    juzLabel: 'Juz',
    loadingSurah: 'Loading Surah',
    surahLoadError: 'Surah could not be loaded.',
    surahLabel: 'Surah',
    versesLabel: 'Verses',
    playSurah: 'Play Surah',
    translationLabel: 'Translation',
    reciterLabel: 'Reciter',
    tajweedOn: 'Color Tajweed: On',
    tajweedOff: 'Color Tajweed: Off',
    wordByWordAll: 'Word-by-Word All',
    transliteration: 'Transliteration',
    tajweedFilter: 'Tajweed Filter:',
    bismillahMeaning: 'In the name of Allah, the Entirely Merciful, the Especially Merciful',
    play: 'Play',
    words: 'Words',
    tafsir: 'Tafsir',
    saved: 'Saved',
    save: 'Save',
    note: 'Note',
    loadingWords: 'Loading word-by-word analysis...',
    personalNote: 'Personal Note:',
    reflectionNoteFor: 'Reflection Note for',
    notePlaceholder: 'Write your reflection, tajweed reminder, or study note...',
    saveNote: 'Save Note',
    cancel: 'Cancel',
    showTranslation: 'Show Translation',
    hideTranslation: 'Hide Translation',
  },
  pageView: {
    headerMetaPrefix: 'Madani Mushaf · Page',
    of604: 'of 604',
    title: '15-Line Illuminated Tajweed Mushaf',
    tajweedOn: 'Color Tajweed: On',
    tajweedOff: 'Color Tajweed: Off',
    go: 'Go',
    next: 'Next',
    prev: 'Prev',
    highlightRule: 'Highlight Tajweed Rule:',
    selectedVerse: 'Selected Verse:',
    listenAyah: 'Listen Ayah',
    readTafsir: 'Read Tafsir',
    renderingPage: 'Rendering Mushaf Page',
    unavailable: 'Mushaf page unavailable.',
    pageFoot: 'Page',
    tapHint: 'Tap any verse to listen or inspect Tafsir',
    selectSurah: 'Surah:',
    verseTranslationLabel: 'Translation:',
  },
  tajweedStudio: {
    kicker: 'Ahkam al-Tajweed · Color-Coded Pronunciation Atlas',
    title: 'Tajweed Rules & Interactive Practice',
    subtitle:
      'Master the seven core Tajweed rule families used throughout the color-coded Mushaf. Inspect real Quranic verses, listen to reciters, and test your eye in the Tajweed Drill.',
    syncedBadge: 'Synced with Mushaf & Surah Reader',
    allFamilies: 'All 7 Rule Families',
    applicationLabel: 'Application: ',
    listen: 'Listen',
    openSurah: 'Open Surah',
    quizTitle: 'Tajweed Rule Identifier Drill',
    scoreLabel: 'Score:',
    questionOf: 'Question {n} of {total}',
    prevExample: 'Previous',
    nextExample: 'Next Example',
    resetDrill: 'Reset Drill',
    allRulesQuiz: 'All Rules (21)',
    correctFeedback: 'Correct! Rule identified:',
    wrongFeedback: 'Not quite — the highlighted rule is:',
    legendNames: {
      ghunnah: 'Ghunnah',
      idgham: 'Idgham',
      ikhfa: 'Ikhfa',
      iqlab: 'Iqlab',
      qalqalah: 'Qalqalah',
      madd: 'Madd Elongation',
      silent: 'Silent / Wasl',
    },
    rules: {
      ghunnah: {
        title: 'Ghunnah (Nasal Resonance)',
        timing: '2 Counts (Harakat)',
        letters: 'نّ · مّ (Noon & Meem Mushaddadah)',
        description:
          'A clear nasal sound resonating from the nasal passage (Al-Khayshum) whenever Noon or Meem carries a Shaddah.',
        howToApply:
          'Hold the vibration gently in the nose for two counts without forcing or exaggerating the mouth shape.',
      },
      qalqalah: {
        title: 'Qalqalah (Echoing Bounce)',
        timing: 'Crisp Echo',
        letters: 'ق · ط · ب · ج · د (قُطْبُ جَدّ)',
        description:
          'A rebounding acoustic release produced when one of the five Qalqalah letters carries a Sukoon or is stopped upon.',
        howToApply:
          'Release the articulation point quickly with a natural echo—light mid-word (Sughra), stronger at verse stops (Kubra).',
      },
      ikhfa: {
        title: 'Ikhfa Haqiqi & Shafawi',
        timing: '2 Counts (Nasal)',
        letters: '15 letters after نْ/tanween · ب after مْ',
        description:
          'A gentle concealment between clear pronunciation (Izhar) and full merging (Idgham) accompanied by a 2-count nasal Ghunnah.',
        howToApply:
          'Hover the tongue just shy of the next letter’s articulation point while letting the nasal hum carry smoothly.',
      },
      idgham: {
        title: 'Idgham (Merging Letters)',
        timing: '2 Counts (with Ghunnah) / 0 (without)',
        letters: 'ي · ر · م · ل · و · ن (يَرْمَلُون)',
        description:
          'Noon Sakinah or Tanween merges completely into the following letter from Yarmaloon—with nasalization for ينمو and clean merge for ل ر.',
        howToApply:
          'Bypass the Noon tip and step straight into the doubled second letter; hold the nasal hum only for ي ن م و.',
      },
      iqlab: {
        title: 'Iqlab (Conversion to Meem)',
        timing: '2 Counts',
        letters: 'نْ or Tanween followed by ب',
        description:
          'When Noon Sakinah or Tanween meets Baa (ب), the Noon sound turns into a concealed Meem with light lip contact and Ghunnah.',
        howToApply:
          'Close the lips lightly on a soft Meem for two counts before releasing cleanly into the Baa.',
      },
      madd: {
        title: 'Madd (Vowel Elongations)',
        timing: '2, 4–5, or 6 Counts',
        letters: 'ا · و · ي (Madd Letters)',
        description:
          'Measured prolongation of vowel sounds—2 counts for natural Madd Tabi’i, 4–5 for Wajib/Ja’iz, and 6 counts for Madd Lazim.',
        howToApply:
          'Keep your vocal tone steady and proportional across counts without breaking breath or adding extra consonants.',
      },
      silent: {
        title: 'Hamzat al-Wasl & Laam Shamsiyah',
        timing: 'Silent when linked',
        letters: 'ٱ (Wasl) · ال الشمسية',
        description:
          'Letters shaded in stone gray are omitted in connected recitation—connecting directly from the preceding vowel into the next sounded consonant.',
        howToApply:
          'Do not pronounce Hamzat al-Wasl mid-phrase or Laam before sun letters; glide straight into the doubled letter.',
      },
    },
    quizPrompts: {
      q_ghunnah_1: 'Identify the rule highlighted in emerald green on نَّ:',
      q_ghunnah_2: 'Identify the nasalized rule highlighted in green on إِنَّا:',
      q_ghunnah_3: 'Identify the rule highlighted in green on Meem Mushaddadah in حَمَّالَةَ:',
      q_qalqalah_1: 'Identify the echoing rule highlighted in amber on دٌ at the stop:',
      q_qalqalah_2: 'Identify the echoing bounce highlighted in amber on يَلِدْ / يُولَدْ:',
      q_qalqalah_3: 'Identify the echoing stop rule highlighted in amber on قِ:',
      q_ikhfa_1: 'Identify the concealed rule highlighted in sky blue on ن شَ:',
      q_ikhfa_2: 'Identify the concealed rule highlighted in sky blue on ن صَ:',
      q_ikhfa_3: 'Identify the labial concealment rule highlighted in cyan on م بِ:',
      q_idgham_1: 'Identify the merging rule with nasalization highlighted in teal on رٌ مِّ:',
      q_idgham_2: 'Identify the complete merging rule without nasalization on لٌ لِّ:',
      q_idgham_3: 'Identify the merging rule with Ghunnah highlighted in teal on بٍ وَ:',
      q_iqlab_1: 'Identify the conversion rule highlighted in indigo on نۢبَ:',
      q_iqlab_2: 'Identify the conversion rule highlighted in indigo on مِنۢ بَعْدِ:',
      q_iqlab_3: 'Identify the tanween-to-meem conversion highlighted in indigo on ۢا بِ:',
      q_madd_1: 'Identify the 6-count prolongation highlighted in crimson on آ:',
      q_madd_2: 'Identify the obligatory connected prolongation highlighted in red on جَآءَ:',
      q_madd_3: 'Identify the 6-count necessary prolongation highlighted on ٱلصَّآخَّةُ:',
      q_silent_1: 'Identify the gray letters omitted during connected recitation (ٱ and Laam):',
      q_silent_2: 'Identify the silent Wasl and assimilated Laam in gray on ٱلدِّينِ:',
      q_silent_3: 'Identify the silent Alif and Wasl highlighted in gray in كَفَرُوا۟:',
    },
  },
  searchStudio: {
    kicker: '6,236 Verses · Arabic & Translation Index',
    title: 'Search the Quran',
    subtitle: 'Query across Arabic text, transliteration, and translation simultaneously.',
    placeholder: 'Search words, concepts, or Arabic terms...',
    searching: 'Searching...',
    searchBtn: 'Search',
    topicsLabel: 'Topics:',
    searchingCount: 'Searching across 6,236 verses...',
    showingResults: 'Showing',
    resultsFor: 'results for',
    noMatches: 'No verses matched',
    matchedIn: 'Matched in',
    play: 'Play',
    tafsir: 'Tafsir',
    openReader: 'Open in Reader',
    suggestedTopics: [
      { label: 'mercy', query: 'mercy' },
      { label: 'patience', query: 'patience' },
      { label: 'knowledge', query: 'knowledge' },
      { label: 'light', query: 'light' },
      { label: 'gratitude', query: 'gratitude' },
      { label: 'intention', query: 'intention' },
      { label: 'heart', query: 'heart' },
      { label: 'peace', query: 'peace' },
    ],
  },
  hifz: {
    subTabRecall: 'Hifz Recall Studio',
    subTabMutashabihat: 'Mutashabihat Disambiguation',
    kicker: 'Active Memorization & Tajweed Recall',
    title: 'Hifz Recall Studio',
    subtitle:
      'Hide words or full verses, inspect Color Tajweed on revealed ayahs, test word order, and track mastery.',
    rangeMastered: 'Range Mastered:',
    reVeilAll: 'Re-Veil All',
    surahLabel: 'Surah',
    fromAyah: 'From Ayah',
    toAyah: 'To Ayah',
    tajweedOn: 'Color Tajweed: On',
    tajweedOff: 'Color Tajweed: Off',
    translationOn: 'Translation On',
    translationOff: 'Translation Off',
    modeFirstWord: 'First Word Cue',
    modeCloze: 'Cloze Blanks',
    modeBlind: 'Full Blind Recall',
    modeScramble: 'Word Scramble',
    maskDensity: 'Masking Density:',
    tajweedOnRevealed: 'Tajweed on Revealed Ayahs:',
    preparingWorkspace: 'Preparing recall workspace...',
    practiceAyah: 'Practice Ayah',
    listenCue: 'Listen Cue',
    reshuffle: 'Reshuffle',
    meaningCue: 'Meaning cue:',
    loadingTokens: 'Loading word tokens...',
    reconstructedSequence: 'Your Reconstructed Sequence (tap a word to remove)',
    tapTilesHint: 'Tap the Arabic word tiles below in order from right to left...',
    exactMatch: 'Exact Sequence Match — Ayah reconstructed cleanly.',
    markMastered: 'Mark Mastered',
    tajweedVerification: 'Color Tajweed Verification',
    orderDiffers: 'Word order differs from the verse — tap rose tiles above to adjust.',
    availableTiles: 'Available Word Tiles',
    listen: 'Listen',
    veilVerse: 'Veil Verse',
    revealVerse: 'Reveal Verse',
    blindPrompt: 'Recite {key} from memory — tap to reveal Arabic text',
    confidence: 'Confidence:',
    autoConfidenceHint: '(auto-updated by accuracy · editable)',
    needsReview: 'Needs Review',
    familiar: 'Familiar',
    mastered: 'Mastered',
    ayahsUnit: 'ayahs',
    typeWordPlaceholder: 'Type the missing Arabic word...',
    checkWord: 'Check',
    hintReveal: 'Reveal',
    correctWordFeedback: 'Correct!',
    wrongWordFeedback: 'Does not match — try again',
    clickBlankPrompt: 'Tap any veiled slot to type the missing Arabic word and verify recall',
    errorsCountLabel: 'Mistakes:',
    hintsCountLabel: 'Hints:',
    progressTitle: 'Memorization Progress',
    progressSubtitle: 'Tracks memorized Ayahs over the last 30 days',
    progressTotalLabel: 'Total Memorized',
    progressLast30Label: 'Last 30 Days',
    progressTodayLabel: 'Today',
    progressModeCumulative: 'Cumulative',
    progressModeDaily: 'Daily',
    progressTooltipCumulative: 'Total Memorized Ayahs',
    progressTooltipDaily: 'Memorized on Day',
    progressEmptyHint: 'Mark Ayahs as Mastered during recall practice to track your 30-day curve.',
    progressSignInNote: 'Sign in with Google to save and sync your 30-day memorization history.',
  },
  mutashabihat: {
    stats: '1,211 Entries · 2,389 Similar Pairs · 81 Surahs',
    title: 'Mutashabihat Disambiguation Lab',
    subtitle:
      'Huffaz often transition unintentionally between resembling verses across surahs. Inspect side-by-side pairs with divergent Arabic words highlighted, or drill recognition in Quiz mode.',
    exploreMode: 'Explore & Word Diff',
    quizMode: 'Disambiguation Quiz',
    randomPair: 'Random Similar Pair',
    identifySurah: 'Identify the Exact Surah',
    sessionScore: 'Score in this session:',
    nextQuestion: 'Next Question',
    loadingQuiz: 'Loading quiz pair...',
    oftenConfusedWith: 'Often confused with',
    spotlightPair: 'Spotlight Pair',
    dismiss: 'Dismiss',
    inspectSurah: 'Inspect Surah',
    divergingWordsNote: 'Highlighted words diverge between verses',
    loadingPairs: 'Loading Mutashabihat pairs...',
    noEntries: 'No similar verse entries found for this surah.',
    prevPage: 'Previous Page',
    pageLabel: 'Page',
    ofLabel: 'of',
    nextPage: 'Next Page',
    primaryBadge: 'Primary',
    resemblesBadge: 'Resembles',
    play: 'Play',
    open: 'Open',
  },
  prayer: {
    title: 'Prayer Times, Qibla & Hijri Calendar',
    detectLocation: 'Detect My Location',
    searchPlaceholder: 'Search any city worldwide (e.g. Sidi Bel Abbès, Oran, Lyon)...',
    searching: 'Searching...',
    setCity: 'Set City',
    quickCities: 'Quick Cities:',
    calcMethod: 'Calculation Method',
    asrLabel: 'Asr',
    dailySchedule: 'Daily Prayer Schedule',
    loadingTimes: 'Loading times...',
    nextPrefix: 'Next:',
    calculating: 'Calculating astronomical prayer times...',
    upcoming: '· Upcoming',
    qiblaTitle: 'Qibla Direction',
    qiblaSub: 'Clockwise angle from True North (0°) to the Kaaba',
    atKaabaFallback: 'You are at the Sacred Mosque in Makkah.',
    faceBearingPrefix: 'Face',
    faceBearingSuffix: 'clockwise from True North',
    trueNorthBearing: 'True North Bearing',
    distanceToKaaba: 'Distance to Kaaba',
    kmUnit: 'km',
    loadingQibla: 'Loading Qibla calculation...',
    calendarTitle: 'Islamic Calendar & Upcoming Events',
    todayPrefix: 'Today:',
    nextEventPrefix: 'Next:',
    ummAlQuraNote: 'Umm al-Qura Calendar (dates may vary ±1–2 days by moon sighting)',
    myLocation: 'My Location',
    myCurrentLocation: 'My Current Location',
    geoUnsupported: 'Geolocation is not supported in this browser.',
    geoDetecting: 'Detecting your coordinates...',
    geoUnavailable: 'Location permission unavailable. Search your city below.',
    noCityFound: 'No city found for',
    shafi: 'Shafi Asr',
    hanafi: 'Hanafi Asr',
    prayers: {
      imsak: 'Imsak',
      fajr: 'Fajr (Dawn)',
      sunrise: 'Sunrise',
      dhuhr: 'Dhuhr (Noon)',
      asr: 'Asr (Afternoon)',
      maghrib: 'Maghrib (Sunset)',
      isha: 'Isha (Night)',
    },
  },
  companion: {
    kicker: 'Daily Devotion · Knowledge · Charity',
    title: 'Islamic Companion Tools',
    subtitle: 'Authentic Duas & Tasbih, 99 Names of Allah, Hadith Collections, and Live Zakat Calculator.',
    tabDuas: 'Duas & Tasbih',
    tabNames: '99 Names',
    tabHadith: 'Hadith',
    tabZakat: 'Zakat',
    tasbihTitle: 'Digital Tasbih',
    targetLabel: 'Target:',
    cyclesLabel: 'Cycles:',
    countDhikr: 'Count Dhikr',
    duaCategoriesTitle: '27 Dua Categories',
    loadingDuas: 'Loading supplications...',
    namesHeader: 'Al-Asma-ul-Husna — The 99 Beautiful Names of Allah',
    namesSearchPlaceholder: 'Search name or meaning...',
    loadingNames: 'Loading 99 Names...',
    hadithSearchPlaceholder: 'Search hadith...',
    searchBtn: 'Search',
    loadingHadith: 'Loading hadith narrations...',
    hadithPrefix: 'Hadith #',
    prevPage: 'Previous Page',
    pageLabel: 'Page',
    ofLabel: 'of',
    nextPage: 'Next Page',
    zakatTitle: 'Live Nisab Zakat Calculator',
    zakatSub: 'Auto-fetches live spot gold and silver rates via UmmahAPI',
    currency: 'Currency',
    cash: 'Cash & Bank Balances',
    goldGrams: 'Gold Owned (grams)',
    silverGrams: 'Silver Owned (grams)',
    stocks: 'Stocks & Investments',
    businessGoods: 'Business Inventory / Goods',
    otherInvestments: 'Other Zakatable Assets',
    liabilities: 'Short-Term Liabilities / Debts',
    nisabStandard: 'Nisab Standard',
    nisabGoldOption: 'Gold Standard (85g)',
    nisabSilverOption: 'Silver Standard (595g)',
    calculating: 'Calculating...',
    calculateBtn: 'Calculate Zakat Due',
    assessmentTitle: 'Assessment Result',
    zakatPrompt: 'Enter your holdings and submit to calculate Zakat against live spot gold/silver Nisab thresholds.',
    zakatDue: 'Zakat Due',
    aboveNisab: 'Above Nisab threshold — Zakat applies',
    belowNisab: 'Below Nisab threshold — No Zakat due',
    grossWealth: 'Gross Zakatable Wealth',
    goldValue: 'Gold Value',
    silverValue: 'Silver Value',
    netWealth: 'Net Zakatable Wealth',
    nisabLabel: 'Nisab',
    goldPerGram: 'Gold / Gram',
    silverPerGram: 'Silver / Gram',
    zakatAboveNote: 'Zakat of 2.5% is obligatory on this net wealth once held for one full lunar year (Hawl).',
    zakatBelowNote: 'Net wealth is below the selected Nisab threshold, so no Zakat is currently due.',
    zakatError: 'Unable to calculate zakat.',
    duaPrefix: 'Dua',
  },
  tafsir: {
    kickerPrefix: 'Classical Tafsir',
    loading: 'Loading commentary...',
  },
  audio: {
    fullSurah: 'Full Surah',
    ayahLabel: 'Ayah',
    unavailable: 'Audio stream unavailable for this reciter.',
    unablePlay: 'Unable to play audio stream.',
    repeatTitle: 'Ayah repeat count for Hifz',
    speedTitle: 'Playback speed',
  },
};

const DICTIONARIES: Record<AppLanguage, AppCopy> = {
  ar: COPY_AR,
  en: COPY_EN,
};

const HIJRI_MONTH_NAMES: Record<AppLanguage, Record<number, string>> = {
  ar: {
    1: 'مُحَرَّم',
    2: 'صَفَر',
    3: 'رَبِيع الأوّل',
    4: 'رَبِيع الثَّاني',
    5: 'جُمادى الأولى',
    6: 'جُمادى الآخرة',
    7: 'رَجَب',
    8: 'شَعْبَان',
    9: 'رَمَضَان',
    10: 'شَوَّال',
    11: 'ذُو القَعْدة',
    12: 'ذُو الحِجَّة',
  },
  en: {
    1: 'Muharram',
    2: 'Safar',
    3: "Rabi' al-awwal",
    4: "Rabi' al-thani",
    5: 'Jumada al-awwal',
    6: 'Jumada al-thani',
    7: 'Rajab',
    8: "Sha'ban",
    9: 'Ramadan',
    10: 'Shawwal',
    11: "Dhu al-Qi'dah",
    12: 'Dhu al-Hijjah',
  },
};

const EVENT_AR_MAP: Record<string, { name: string; desc: string }> = {
  'Islamic New Year': {
    name: 'رأس السنة الهجرية',
    desc: 'بداية العام الهجري الجديد وذكرى الهجرة النبوية المباركة.',
  },
  'Day of Ashura': {
    name: 'يوم عاشوراء',
    desc: 'اليوم العاشر من محرم، يوم الصيام والشكر الذي نجّى الله فيه موسى عليه السلام.',
  },
  'Mawlid an-Nabi': {
    name: 'المولد النبوي الشريف',
    desc: 'ذكرى مولد النبي محمد صلى الله عليه وسلم.',
  },
  'Mawlid al-Nabi': {
    name: 'المولد النبوي الشريف',
    desc: 'ذكرى مولد النبي محمد صلى الله عليه وسلم.',
  },
  "Isra and Mi'raj": {
    name: 'الإسراء والمعراج',
    desc: 'الليلة المباركة التي أُسري فيها بالنبي صلى الله عليه وسلم وعُرج به إلى السماوات العلا.',
  },
  "Isra' and Mi'raj": {
    name: 'الإسراء والمعراج',
    desc: 'الليلة المباركة التي أُسري فيها بالنبي صلى الله عليه وسلم وعُرج به إلى السماوات العلا.',
  },
  "Mid-Sha'ban": {
    name: 'ليلة النصف من شعبان',
    desc: 'ليلة مباركة في شهر شعبان تسبق قدوم شهر رمضان.',
  },
  'Laylat al-Baraat': {
    name: 'ليلة النصف من شعبان',
    desc: 'ليلة مباركة في شهر شعبان تسبق قدوم شهر رمضان.',
  },
  'Start of Ramadan': {
    name: 'غرة شهر رمضان المبارك',
    desc: 'أول أيام شهر الصيام والقيام ونزول القرآن الكريم.',
  },
  'Laylat al-Qadr window begins': {
    name: 'تحري ليلة القدر (العشر الأواخر)',
    desc: 'العشر الأواخر من رمضان وفي أوتارها ليلة القدر التي هي خير من ألف شهر.',
  },
  'Laylat al-Qadr': {
    name: 'ليلة القدر المباركة',
    desc: 'ليلة خير من ألف شهر في العشر الأواخر من رمضان.',
  },
  'Eid al-Fitr': {
    name: 'عيد الفطر المبارك',
    desc: 'عيد الفرح والشكر لله بعد إتمام صيام شهر رمضان.',
  },
  'Hajj begins': {
    name: 'بداية مناسك الحج (يوم التروية)',
    desc: 'اليوم الثامن من ذي الحجة وبداية مناسك الحج إلى بيت الله الحرام.',
  },
  'Day of Arafah': {
    name: 'يوم عرفة',
    desc: 'أعظم أيام الحج ومغفرة الذنوب في التاسع من ذي الحجة.',
  },
  'Eid al-Adha': {
    name: 'عيد الأضحى المبارك',
    desc: 'عيد النحر والأضحية إحياءً لسنّة نبي الله إبراهيم عليه السلام.',
  },
};

const CITY_NAME_MAP: Record<AppLanguage, Record<string, string>> = {
  ar: {
    'Sidi Bel Abbès, DZ': 'سيدي بلعباس، الجزائر',
    'Algiers, DZ': 'الجزائر العاصمة',
    'Oran, DZ': 'وهران، الجزائر',
    'Constantine, DZ': 'قسنطينة، الجزائر',
    'Makkah, SA': 'مكة المكرمة',
    'Madinah, SA': 'المدينة المنورة',
    'Cairo, EG': 'القاهرة، مصر',
    'Istanbul, TR': 'إسطنبول، تركيا',
    'London, UK': 'لندن، المملكة المتحدة',
    'Paris, FR': 'باريس، فرنسا',
    'New York, US': 'نيويورك، أمريكا',
    'Kuala Lumpur, MY': 'كوالالمبور، ماليزيا',
  },
  en: {},
};

const PRAYER_METHODS_MAP: Record<AppLanguage, Record<string, string>> = {
  ar: {
    MuslimWorldLeague: 'رابطة العالم الإسلامي',
    'Muslim World League': 'رابطة العالم الإسلامي',
    Egyptian: 'الهيئة المصرية العامة للمساحة',
    'Egyptian General Authority of Survey': 'الهيئة المصرية العامة للمساحة',
    Karachi: 'جامعة العلوم الإسلامية بكراتشي',
    'University of Islamic Sciences, Karachi': 'جامعة العلوم الإسلامية بكراتشي',
    UmmAlQura: 'جامعة أم القرى بمكة المكرمة',
    'Umm Al-Qura University, Makkah': 'جامعة أم القرى بمكة المكرمة',
    Dubai: 'دائرة الشؤون الإسلامية بدبي',
    MoonsightingCommittee: 'لجنة رؤية الهلال العالمية',
    'Moonsighting Committee Worldwide': 'لجنة رؤية الهلال العالمية',
    NorthAmerica: 'الجمعية الإسلامية لأمريكا الشمالية (ISNA)',
    'Islamic Society of North America (ISNA)': 'الجمعية الإسلامية لأمريكا الشمالية (ISNA)',
    ISNA: 'الجمعية الإسلامية لأمريكا الشمالية (ISNA)',
    'Islamic Society of North America': 'الجمعية الإسلامية لأمريكا الشمالية (ISNA)',
    Kuwait: 'وزارة الأوقاف الكويتية',
    Qatar: 'دولة قطر (90 دقيقة بعد المغرب)',
    Singapore: 'المجلس الإسلامي في سنغافورة (MUIS)',
    Turkey: 'رئاسة الشؤون الدينية التركية (ديانت)',
    Diyanet: 'رئاسة الشؤون الدينية التركية (ديانت)',
    'Diyanet (Turkey)': 'رئاسة الشؤون الدينية التركية (ديانت)',
    Tehran: 'معهد الجيوفيزياء بجامعة طهران',
    'Institute of Geophysics, University of Tehran': 'معهد الجيوفيزياء بجامعة طهران',
    JAKIM: 'إدارة التنمية الإسلامية الماليزية (JAKIM)',
    'Jabatan Kemajuan Islam Malaysia': 'إدارة التنمية الإسلامية الماليزية (JAKIM)',
    UOIF: 'اتحاد المنظمات الإسلامية في فرنسا (UOIF)',
    'Union des Organisations Islamiques de France': 'اتحاد المنظمات الإسلامية في فرنسا (UOIF)',
    Gulf: 'منطقة الخليج العربي',
    'Gulf Region': 'منطقة الخليج العربي',
    Algeria: 'وزارة الشؤون الدينية والأوقاف الجزائرية',
    'Algerian Ministry of Religious Affairs': 'وزارة الشؤون الدينية والأوقاف الجزائرية',
    Tunisia: 'وزارة الشؤون الدينية التونسية',
    'Tunisian Ministry of Religious Affairs': 'وزارة الشؤون الدينية التونسية',
    Morocco: 'وزارة الأوقاف والشؤون الإسلامية المغربية',
    'Moroccan Ministry of Habous and Islamic Affairs': 'وزارة الأوقاف والشؤون الإسلامية المغربية',
    Jordan: 'وزارة الأوقاف الأردنية',
    'Jordan Ministry of Awqaf': 'وزارة الأوقاف الأردنية',
    Palestine: 'وزارة الأوقاف الفلسطينية',
    'Palestine Ministry of Awqaf': 'وزارة الأوقاف الفلسطينية',
    Jafari: 'المذهب الجعفري (معهد ليفا بقم)',
    'Shia Ithna Ashari (Jafari)': 'المذهب الجعفري (معهد ليفا بقم)',
    Hanafi: 'المذهب الحنفي (ظل المثلين للعصر)',
    'Hanafi Madhab': 'المذهب الحنفي (ظل المثلين للعصر)',
    Shafi: 'المذهب الشافعي (ظل المثل للعصر)',
    'Shafi Madhab': 'المذهب الشافعي (ظل المثل للعصر)',
    Maliki: 'المذهب المالكي (ظل المثل للعصر)',
    'Maliki Madhab': 'المذهب المالكي (ظل المثل للعصر)',
    Hanbali: 'المذهب الحنبلي (ظل المثل للعصر)',
    'Hanbali Madhab': 'المذهب الحنبلي (ظل المثل للعصر)',
  },
  en: {},
};

const TIMEZONE_MAP: Record<AppLanguage, Record<string, string>> = {
  ar: {
    'Africa/Algiers': 'توقيت الجزائر',
    'Asia/Riyadh': 'توقيت مكة والرياض',
    'Africa/Cairo': 'توقيت القاهرة',
    'Europe/Istanbul': 'توقيت إسطنبول',
    'Europe/London': 'توقيت لندن',
    'Europe/Paris': 'توقيت باريس',
    'America/New_York': 'توقيت نيويورك',
    'Asia/Kuala_Lumpur': 'توقيت كوالالمبور',
    'Asia/Dubai': 'توقيت دبي',
    'Africa/Casablanca': 'توقيت الدار البيضاء',
    'Africa/Tunis': 'توقيت تونس',
    'Asia/Amman': 'توقيت عمّان',
  },
  en: {},
};

const DUA_CATEGORY_MAP: Record<AppLanguage, Record<string, string>> = {
  ar: {
    morning: 'أذكار الصباح',
    evening: 'أذكار المساء',
    wudu: 'أذكار الوضوء والطهارة',
    prayer: 'أذكار وأدعية الصلاة',
    after_prayer: 'الأذكار بعد السلام من الصلاة',
    sleep: 'أذكار النوم والاستيقاظ',
    food: 'أدعية الطعام والشراب',
    travel: 'أدعية السفر والركوب',
    home: 'أذكار دخول المنزل والخروج منه',
    masjid: 'أذكار المسجد',
    distress: 'أدعية الكرب والهمّ',
    forgiveness: 'الاستغفار والتوبة',
    illness: 'أدعية المريض والشفاء',
    weather: 'أدعية المطر والرياح والرعد',
    knowledge: 'أدعية طلب العلم النافع',
    parents: 'الدعاء للوالدين',
    guidance: 'أدعية الهداية والاستخارة',
    gratitude: 'أذكار الشكر والحمد',
    protection: 'أدعية الحفظ والتحصين',
    dhikr: 'أذكار عامة وتسبيح',
    marriage: 'أدعية الزواج والأسرة',
    hajj: 'أدعية الحج والعمرة',
    grief: 'أدعية المصيبة والجنائز',
    children: 'الدعاء للأبناء والمولود',
    business: 'أدعية الرزق وطلب الحلال',
    night_prayer: 'أدعية قيام الليل والوتر',
    quran_recitation: 'أدعية تلاوة القرآن الكريم',
  },
  en: {},
};

const ASMA_AR_MEANINGS: Record<number, string> = {
  1: 'ذو الرحمة الواسعة الشاملة لجميع الخلق في الدنيا والمؤمنين في الآخرة.',
  2: 'المتفضل على عباده المؤمنين بالرحمة الخاصة والهداية والنعيم المقيم.',
  3: 'المتصرف في ملكه كيف يشاء، لا رادّ لأمره ولا شريك له في سلطانه.',
  4: 'المنزّه عن كل نقص وعيب، الموصوف بصفات الكمال والجلال.',
  5: 'السالم من كل عيب ونقص، ومصدر الأمن والسلام لعباده في الدنيا والآخرة.',
  6: 'المصدّق لرسله بالمعجزات، والواهب للأمن والطمأنينة لقلوب المؤمنين.',
  7: 'الرقيب الحافظ لجميع الخلائق، المطّلع على سرائرهم وأعمالهم.',
  8: 'الغالب الذي لا يُقهر، القوي المنيع الذي لا يغلبه شيء.',
  9: 'الذي تنفذ مشيئته في كل شيء، ويجبر الكسير ويغني الفقير.',
  10: 'المتعالي عن صفات الخلق، المتفرد بالكبرياء والعظمة والسلطان.',
  11: 'المبدع للكون من العدم على غير مثال سابق بحكمة وتقدير.',
  12: 'الموجد للأشياء والمخلوقات من العدم خالصةً سليمةً متقنة.',
  13: 'الذي يشكّل مخلوقاته ويمنح كلّاً منها صورته وهيئته الخاصة.',
  14: 'الذي يكثر من مغفرة الذنوب ويستر العيوب مهما عظمت إذا تاب عبده.',
  15: 'الذي خضعت له الرقاب وذلّت لعظمته المخلوقات جميعاً.',
  16: 'الكثير العطاء والمنح بغير عوض ولا سؤال من عباده.',
  17: 'المتكفل بأرزاق الخلائق جميعاً، يرزق الأبدان والقلوب بلا انقطاع.',
  18: 'الذي يفتح أبواب الرحمة والرزق والنصر، ويحكم بين عباده بالحق.',
  19: 'المحيط علمه بكل شيء ظاهراً وباطناً، ماضياً وحاضراً ومستقبلاً.',
  20: 'الذي يقبض الأرزاق أو الأرواح بحكمته وعدله البالغ.',
  21: 'الذي يبسط الرزق والرحمة لمن يشاء من عباده جوداً وفضلاً.',
  22: 'الذي يخفض من يشاء من المتكبرين والطغاة بعدله وحكمته.',
  23: 'الذي يرفع أولياءه وأهل الإيمان والعلم درجاتٍ في الدنيا والآخرة.',
  24: 'الواهب للعزة والنصر والرفعة لمن أطاعه واتبع هداه.',
  25: 'الذي يذل أعداءه والمتجبرين بحكمته وعدله.',
  26: 'الذي يسمع جميع الأصوات على اختلاف لغاتها وحاجاتها في آنٍ واحد.',
  27: 'الذي يبصر كل شيء دقّ أو عظم، لا تخفى عليه خافية في الأرض ولا في السماء.',
  28: 'الذي يحكم بين العباد بالحق والعدل، ولا معقّب لحكمه.',
  29: 'المستقيم في أحكامه، الذي يضع كل شيء في موضعه ولا يظلم أحداً.',
  30: 'الرفيق بعباده، الذي يوصل إليهم الخير والبرّ من حيث لا يشعرون.',
  31: 'العالم ببواطن الأمور وخفايا النفوس ودقائق كل شيء.',
  32: 'الذي لا يعاجل العصاة بالعقوبة بل يمهلهم رحمةً وحلماً ليتوبوا.',
  33: 'ذو العظمة المطلقة في ذاته وأسمائه وصفاته وأفعاله.',
  34: 'الذي يغفر الذنوب ويصفح عن التائبين ويمحو السيئات برحمته.',
  35: 'الذي يشكر اليسير من العمل الصالح ويضاعف الأجر أضعافاً كثيرة.',
  36: 'المرتفع فوق جميع خلقه ذاتاً وقدراً وقهراً وعظمة.',
  37: 'الذي صغر أمام عظمته وجلاله كل عظيم في السماوات والأرض.',
  38: 'الذي يحفظ الكون ويحفظ عباده من السوء، ويحصي أعمالهم.',
  39: 'خالق الأقوات وموصلها إلى كل كائن حي بحكمته وتدبيره.',
  40: 'الكافي لعباده في كل شؤونهم، والمحاسب لهم على أعمالهم بدقة.',
  41: 'ذو الجلال والعظمة والكبرياء والصفات العليا الكاملة.',
  42: 'الكثير الخير، الدائم العطاء، الذي يعطي بغير حساب.',
  43: 'المطّلع على أحوال العباد وحركاتهم وسكناتهم لا يغفل لحظة.',
  44: 'الذي يجيب دعاء الداعين ويغيث الملهوفين إذا سألوه بإخلاص.',
  45: 'الواسع في علمه ورحمته ومغفرته ورزقه الذي يشمل كل شيء.',
  46: 'الذي يضع كل شيء في موضعه الصحيح فلا عبث في خلقه ولا في شرعه.',
  47: 'المحب لعباده الصالحين، المتودد إليهم بالنعم والرحمات.',
  48: 'الكامل في الشرف والكرم والعظمة والتمجيد في السماء والأرض.',
  49: 'الذي يبعث الموتى يوم القيامة للحساب، ويبعث الرسل لهداية البشر.',
  50: 'الحاضر الشاهد على كل شيء، الذي لا يغيب عنه شيء في الوجود.',
  51: 'الثابت وجوده حقاً، وقوله حق ووعده حق ودينه حق.',
  52: 'القائم بتدبير شؤون خلقه، الكفيل لمن توكل عليه وفوض أمره إليه.',
  53: 'ذو القوة التامة المطلقة التي لا يعتريها ضعف ولا عجز.',
  54: 'الشديد القوة، الثابت الذي لا ينقطع بأسه ولا يلحقه تعب.',
  55: 'الناصر والمعين للمؤمنين، المتولي لأمرهم وهدايتهم.',
  56: 'المستحق للحمد والثناء في كل حال على نعمه وآلائه.',
  57: 'الذي أحصى كل شيء عدداً بعلمه الشامل الدقيق.',
  58: 'الذي أنشأ الخلق وأبدعه ابتداءً من غير مثال سابق.',
  59: 'الذي يعيد الخلق بعد موتهم كما بدأهم أول مرة.',
  60: 'واهب الحياة للأحياء، ومحيي القلوب بالإيمان والأرض بالمطر.',
  61: 'مقدّر الموت والفناء على جميع المخلوقات بأجل معلوم.',
  62: 'ذو الحياة الأبدية الكاملة التي لا بداية لها ولا نهاية.',
  63: 'القائم بنفسه الغني عن كل ما سواه، والمقيم لجميع المخلوقات.',
  64: 'الغني التام الذي لا يعوزه شيء، والمدرك لكل شيء.',
  65: 'العظيم المجد والشرف والكرم والجود في كل أفعاله.',
  66: 'المتفرد في ذاته وصفاته وأفعاله، لا نظير له ولا شريك.',
  67: 'الفرد الصمد الذي لم يلد ولم يولد ولم يكن له كفواً أحد.',
  68: 'السيد المقصود في الحوائج كلها، الغني عن الخلق جميعاً.',
  69: 'القادر على كل شيء لا يعجزه أمر في الأرض ولا في السماء.',
  70: 'تام القدرة الذي ينفذ قضاؤه وإرادته في كل المخلوقات.',
  71: 'الذي يقدّم من يشاء من خلقه في الرتبة والفضل بحكمته.',
  72: 'الذي يؤخر ما يشاء ويضع الأمور في أوقاتها المقدرة بحكمته.',
  73: 'السابق لكل شيء بلا بداية، فكان الله ولم يكن شيء قبله.',
  74: 'الباقي بعد فناء كل شيء بلا نهاية ولا زوال.',
  75: 'الظاهر فوق كل شيء بعظمته وآياته الباهرة الدالة عليه.',
  76: 'المحتجب عن الأبصار في الدنيا، العالم ببواطن الخلق وأسرارهم.',
  77: 'المتولي لأمور الخلق، المدبر لشؤونهم، المنفرد بالتصرف فيهم.',
  78: 'المرتفع بجلاله وعظمته فوق كل وصف وتصوّر.',
  79: 'الكثير البرّ والإحسان والعطف على عباده في كل حين.',
  80: 'الذي يوفق عباده للتوبة ثم يقبلها منهم ويمحو خطاياهم.',
  81: 'الذي يأخذ الظالمين والمجرمين بعقابه العادل إذا أصروا على الطغيان.',
  82: 'الذي يمحو آثار الذنوب ويتجاوز عن السيئات عفواً وكَرَماً.',
  83: 'شديد الرأفة والرحمة واللطف بعباده في اليسر والعسر.',
  84: 'المالك الحقيقي للملك كله، يؤتي الملك من يشاء وينزعه ممن يشاء.',
  85: 'المستحق للتعظيم والإجلال، المتفضل بالإكرام والإنعام على أوليائه.',
  86: 'العادل في حكمه، المنصف للمظلومين يوم الحساب.',
  87: 'الذي يجمع الناس ليوم الحساب لا ريب فيه، وجامع الفضائل والكمالات.',
  88: 'الغني بذاته عن جميع المخلوقات، والخلق كلهم فقراء إليه.',
  89: 'الذي يغني من يشاء من عباده بفضله ويرزقهم القناعة والكفاية.',
  90: 'الذي يمنع البلاء والحفظ عمن يشاء، أو يمنع ما لا يصلح لعباده بحكمة.',
  91: 'الذي يقدّر الضر والبلاء لحكمة بالغة وامتحانٍ وابتلاء.',
  92: 'الذي يقدّر النفع والخير والبركة لجميع مخلوقاته.',
  93: 'نور السماوات والأرض، الهادي لعباده بنور الوحي والإيمان.',
  94: 'المرشد لعباده إلى طريق الحق والرشاد في الدنيا والآخرة.',
  95: 'المبدع للخلق إبداعاً عجيباً على غير مثال سابق.',
  96: 'الدائم الباقي الذي لا يزول ولا يفنى أبداً.',
  97: 'الباقي بعد فناء الخلق أجمعين، إليه ترجع الأمور كلها.',
  98: 'الحكيم في تدبيره، المرشد لخلقه إلى ما فيه صلاحهم ورشادهم.',
  99: 'الذي لا يعجّل بالعقوبة على العصاة مع قدرته، بل يمهلهم بحلمه.',
};

const HADITH_GRADE_MAP: Record<AppLanguage, Record<string, string>> = {
  ar: {
    sahih: 'صحيح',
    authentic: 'صحيح',
    hasan: 'حسن',
    'hasan/sahih': 'حسن صحيح',
    'sahih/hasan': 'صحيح حسن',
    'hasan sahih': 'حسن صحيح',
    'sahih li-ghayrihi': 'صحيح لغيره',
    'hasan li-ghayrihi': 'حسن لغيره',
    "da'if": 'ضعيف',
    daif: 'ضعيف',
    'daif jiddan': 'ضعيف جداً',
    "da'if jiddan": 'ضعيف جداً',
    weak: 'ضعيف',
    shadh: 'شاذ',
    munkar: 'منكر',
    mawdu: 'موضوع',
    various: 'متنوع الدرجات',
    'sahih (albani)': 'صحيح (الألباني)',
    'hasan (albani)': 'حسن (الألباني)',
    'sahih muslim': 'صحيح مسلم',
    'sahih al-bukhari': 'صحيح البخاري',
  },
  en: {},
};

const CURRENCY_LABELS: Record<AppLanguage, Record<string, { name: string; unit: string }>> = {
  ar: {
    DZD: { name: 'دينار جزائري (د.ج)', unit: 'د.ج' },
    SAR: { name: 'ريال سعودي (ر.س)', unit: 'ر.س' },
    AED: { name: 'درهم إماراتي (د.إ)', unit: 'د.إ' },
    USD: { name: 'دولار أمريكي ($)', unit: 'دولار أمريكي' },
    EUR: { name: 'يورو (€)', unit: 'يورو' },
    GBP: { name: 'جنيه إسترليني (£)', unit: 'جنيه إسترليني' },
    MYR: { name: 'رينغيت ماليزي', unit: 'رينغيت' },
  },
  en: {
    DZD: { name: 'Algerian Dinar (DZD)', unit: 'DZD' },
    SAR: { name: 'Saudi Riyal (SAR)', unit: 'SAR' },
    AED: { name: 'UAE Dirham (AED)', unit: 'AED' },
    USD: { name: 'US Dollar (USD)', unit: 'USD' },
    EUR: { name: 'Euro (EUR)', unit: 'EUR' },
    GBP: { name: 'British Pound (GBP)', unit: 'GBP' },
    MYR: { name: 'Malaysian Ringgit (MYR)', unit: 'MYR' },
  },
};

const RECITER_AR_MAP: Record<string, string> = {
  'Mishary Rashid Alafasy': 'مشاري راشد العفاسي',
  'Abdul Rahman Al-Sudais': 'عبد الرحمن السديس',
  'Abdul Basit Abdul Samad': 'عبد الباسط عبد الصمد (مرتل)',
  'Abdul Basit Abdul Samad (Mujawwad)': 'عبد الباسط عبد الصمد (مجود)',
  'Maher Al Muaiqly': 'ماهر المعيقلي',
  'Saad Al-Ghamdi': 'سعد الغامدي',
  'Hani Ar-Rifai': 'هاني الرفاعي',
  'Abu Bakr Al Shatri': 'أبو بكر الشاطري',
  'Yasser Al-Dosari': 'ياسر الدوسري',
  'Saud Al-Shuraim': 'سعود الشريم',
  'Abdullah Al-Juhany': 'عبد الله عواد الجهني',
  'Bandar Baleela': 'بندر بليلة',
  'Abdullah Al-Buajan': 'عبد الله البعيجان',
};

const COMPASS_MAP: Record<AppLanguage, Record<string, string>> = {
  ar: {
    N: 'شمال',
    NNE: 'شمال شمال شرق',
    NE: 'شمال شرق',
    ENE: 'شرق شمال شرق',
    E: 'شرق',
    ESE: 'شرق جنوب شرق',
    SE: 'جنوب شرق',
    SSE: 'جنوب جنوب شرق',
    S: 'جنوب',
    SSW: 'جنوب جنوب غرب',
    SW: 'جنوب غرب',
    WSW: 'غرب جنوب غرب',
    W: 'غرب',
    WNW: 'غرب شمال غرب',
    NW: 'شمال غرب',
    NNW: 'شمال شمال غرب',
  },
  en: {},
};

const TRANSLATION_LABELS_MAP: Record<AppLanguage, Record<string, string>> = {
  ar: {
    sahih_international: 'صحيح إنترناشيونال (الإنجليزية)',
    pickthall: 'بيكتال (الإنجليزية)',
    yusuf_ali: 'يوسف علي (الإنجليزية)',
    french: 'الترجمة الفرنسية',
    turkish: 'ديانت التركية',
    indonesian: 'الترجمة الإندونيسية',
    urdu: 'الترجمة الأردية',
    german: 'الترجمة الألمانية',
    spanish: 'الترجمة الإسبانية',
  },
  en: {},
};

const TAFSIR_LABELS_MAP: Record<
  AppLanguage,
  Record<string, { label: string; author: string }>
> = {
  ar: {
    muyassar: { label: 'التفسير الميسر', author: 'مجمع الملك فهد' },
    ibn_kathir_ar: { label: 'تفسير ابن كثير (العربية)', author: 'الحافظ ابن كثير' },
    ibn_kathir: { label: 'تفسير ابن كثير (بالإنجليزية)', author: 'الحافظ ابن كثير' },
    maarif: { label: 'معارف القرآن (بالإنجليزية)', author: 'المفتي محمد شفيع' },
  },
  en: {
    ibn_kathir: { label: 'Ibn Kathir (English)', author: 'Hafiz Ibn Kathir' },
    maarif: { label: "Ma'arif al-Qur'an", author: 'Mufti Muhammad Shafi' },
    muyassar: { label: 'Tafsir Al-Muyassar', author: 'King Fahd Complex (AR)' },
    ibn_kathir_ar: { label: 'Tafsir Ibn Kathir (AR)', author: 'Hafiz Ibn Kathir' },
  },
};

function convertDuaReference(rawRef: string, lang: AppLanguage): string {
  if (!rawRef) return '';
  if (lang === 'en') return rawRef;
  const translated = rawRef
    .replace(/Sahih al-Bukhari/gi, 'صحيح البخاري')
    .replace(/Sahih Muslim/gi, 'صحيح مسلم')
    .replace(/Sunan Abi Dawud|Sunan Abu Dawud/gi, 'سنن أبي داود')
    .replace(/Jami'? at-Tirmidhi/gi, 'جامع الترمذي')
    .replace(/Sunan an-Nasa'?i/gi, 'سنن النسائي')
    .replace(/Sunan Ibn Majah/gi, 'سنن ابن ماجه')
    .replace(/Muwatta Malik/gi, 'موطأ مالك')
    .replace(/Musnad Ahmad/gi, 'مسند أحمد')
    .replace(/Hisn al-Muslim/gi, 'حصن المسلم')
    .replace(/Riyad as-Salihin/gi, 'رياض الصالحين')
    .replace(/Al-Adab al-Mufrad/gi, 'الأدب المفرد')
    .replace(/Quran|Qur'an/gi, 'القرآن الكريم')
    .replace(/Surah/gi, 'سورة');
  // In Arabic mode, if any untranslated Latin words remain, omit raw English fallback
  if (/[A-Za-z]/.test(translated)) return '';
  return translated;
}

interface I18nContextValue {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
  isRtl: boolean;
  copy: AppCopy;
  surahTitle: (surah?: Pick<SurahSummary, 'name_arabic' | 'name_english'> | null) => string;
  revelationLabel: (place: string) => string;
  prayerName: (keyOrName: string) => string;
  prayerMethodName: (keyOrName: string, fallback?: string) => string;
  formatTimezone: (tz: string) => string;
  hijriMonthName: (month: number) => string;
  localizeEvent: (ev: { name: string; description: string }) => { name: string; description: string };
  cityDisplayName: (rawLabel: string) => string;
  duaCategoryName: (id: string, fallback: string) => string;
  localizeDuaRef: (ref?: string) => string;
  asmaMeaning: (number: number, fallbackMeaning?: string) => string;
  localizeHadithGrade: (grade?: string | null) => string;
  localizeCurrencyName: (code: string) => string;
  localizeCurrencyUnit: (code: string) => string;
  localizeReciterName: (rawName: string) => string;
  localizeCompassBearing: (bearing: string) => string;
  localizeTranslationLabel: (key: string, fallbackLabel: string, fallbackLanguage: string) => string;
  localizeTafsirOption: (key: string, fallbackLabel: string, fallbackAuthor: string) => { label: string; author: string };
  localizeMatchedIn: (matchedIn: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [rawLang, setRawLang] = usePersistentState<string>('tanzeel.app.lang', 'ar');
  const lang: AppLanguage = rawLang === 'en' ? 'en' : 'ar';

  useEffect(() => {
    if (rawLang !== lang) {
      setRawLang(lang);
    }
  }, [rawLang, lang, setRawLang]);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const value = useMemo<I18nContextValue>(() => {
    const copy = DICTIONARIES[lang] || COPY_AR;
    const isRtl = lang === 'ar';

    return {
      lang,
      setLang: (next: AppLanguage) => setRawLang(next),
      isRtl,
      copy,
      surahTitle: (surah) => {
        if (!surah) return '';
        return lang === 'ar' ? surah.name_arabic : surah.name_english;
      },
      revelationLabel: (place) => {
        if (lang === 'ar') return place === 'makkah' ? 'مكية' : 'مدنية';
        return place === 'makkah' ? 'Makki' : 'Madani';
      },
      prayerName: (keyOrName) => {
        const lower = keyOrName.toLowerCase().trim();
        return copy.prayer.prayers[lower] || keyOrName;
      },
      prayerMethodName: (keyOrName, fallback) => {
        const map = PRAYER_METHODS_MAP[lang];
        if (map[keyOrName]) return map[keyOrName];
        if (fallback && map[fallback]) return map[fallback];
        return fallback || keyOrName;
      },
      formatTimezone: (tz) => {
        if (!tz) return '';
        if (TIMEZONE_MAP[lang][tz]) return TIMEZONE_MAP[lang][tz];
        if (lang === 'en') return tz;
        try {
          const parts = new Intl.DateTimeFormat(lang, {
            timeZone: tz,
            timeZoneName: 'longGeneric',
          }).formatToParts(new Date());
          const tzName = parts.find((p) => p.type === 'timeZoneName')?.value;
          if (tzName) return tzName;
        } catch {
          // ignore
        }
        return tz;
      },
      hijriMonthName: (month) => {
        return HIJRI_MONTH_NAMES[lang][month] || `${month}`;
      },
      localizeEvent: (ev) => {
        if (lang === 'ar' && EVENT_AR_MAP[ev.name]) {
          return { name: EVENT_AR_MAP[ev.name].name, description: EVENT_AR_MAP[ev.name].desc };
        }
        return ev;
      },
      cityDisplayName: (rawLabel) => {
        return CITY_NAME_MAP[lang][rawLabel] || rawLabel;
      },
      duaCategoryName: (id, fallback) => {
        return DUA_CATEGORY_MAP[lang][id] || fallback;
      },
      localizeDuaRef: (ref) => {
        if (!ref) return '';
        return convertDuaReference(ref, lang);
      },
      asmaMeaning: (number, fallbackMeaning = '') => {
        if (lang === 'ar') return ASMA_AR_MEANINGS[number] || '';
        return fallbackMeaning;
      },
      localizeHadithGrade: (grade) => {
        if (!grade) return '';
        const key = grade.toLowerCase().trim();
        const mapped = HADITH_GRADE_MAP[lang][key];
        if (mapped) return mapped;
        if (lang === 'ar' && /[A-Za-z]/.test(grade)) return '';
        return grade;
      },
      localizeCurrencyName: (code) => {
        const upper = code.toUpperCase();
        return CURRENCY_LABELS[lang][upper]?.name || upper;
      },
      localizeCurrencyUnit: (code) => {
        const upper = code.toUpperCase();
        return CURRENCY_LABELS[lang][upper]?.unit || upper;
      },
      localizeReciterName: (rawName) => {
        if (lang === 'ar') return RECITER_AR_MAP[rawName] || rawName;
        return rawName;
      },
      localizeCompassBearing: (bearing) => {
        if (!bearing) return '';
        const upper = bearing.toUpperCase().trim();
        return COMPASS_MAP[lang][upper] || bearing;
      },
      localizeTranslationLabel: (key, fallbackLabel, fallbackLanguage) => {
        return TRANSLATION_LABELS_MAP[lang][key] || `${fallbackLabel} (${fallbackLanguage})`;
      },
      localizeTafsirOption: (key, fallbackLabel, fallbackAuthor) => {
        return (
          TAFSIR_LABELS_MAP[lang][key] || {
            label: fallbackLabel,
            author: fallbackAuthor,
          }
        );
      },
      localizeMatchedIn: (matchedIn) => {
        const lower = matchedIn.toLowerCase().trim();
        if (lang === 'ar') {
          if (lower === 'arabic') return 'النص القرآني';
          if (lower === 'translation') return 'الترجمة';
          return matchedIn;
        }
        return matchedIn;
      },
    };
  }, [lang, setRawLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return ctx;
}
