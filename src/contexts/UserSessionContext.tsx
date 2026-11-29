import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import { BookmarkEntry, HifzRecord, HifzStatus, TranslationKey } from '../types/quran';

const LEGACY_SHARED_KEYS = [
  'tanzeel.mushaf.page',
  'tanzeel.reader.surah.v2',
  'tanzeel.bookmarks',
  'tanzeel.notes',
  'tanzeel.hifz',
  'tanzeel.reader.translation',
  'tanzeel.audio.reciter',
];

const DEFAULT_SURAH = 1;
const DEFAULT_PAGE = 1;
const DEFAULT_TRANSLATION: TranslationKey = 'sahih_international';
const DEFAULT_RECITER = 1;

function clampSurah(n: number): number {
  const num = Math.trunc(Number(n) || DEFAULT_SURAH);
  return Math.max(1, Math.min(114, num));
}

function clampPage(n: number): number {
  const num = Math.trunc(Number(n) || DEFAULT_PAGE);
  return Math.max(1, Math.min(604, num));
}

function clampReciter(n: number): number {
  const num = Math.trunc(Number(n) || DEFAULT_RECITER);
  return Math.max(1, Math.min(50, num));
}

function sanitizeTranslationKey(key: string): TranslationKey {
  const cleaned = key.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 40);
  return (cleaned || DEFAULT_TRANSLATION) as TranslationKey;
}

function toVerseDocId(verseKey: string): string {
  return verseKey.replace(':', '_').replace(/[^0-9_]/g, '').slice(0, 20);
}

interface UserSessionContextValue {
  user: User | null;
  authReady: boolean;
  signingIn: boolean;
  syncingProfile: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  resetMyProgress: () => Promise<void>;
  activeSurahNumber: number;
  activeMushafPage: number;
  translationKey: TranslationKey;
  selectedReciterId: number;
  bookmarks: BookmarkEntry[];
  notes: Record<string, string>;
  hifzMap: Record<string, HifzStatus>;
  hifzRecords: Record<string, HifzRecord>;
  updateActiveSurah: (surahNumber: number, pageNumber?: number) => void;
  updateActiveMushafPage: (pageNumber: number) => void;
  updateTranslationKey: (
    next: TranslationKey | ((prev: TranslationKey) => TranslationKey)
  ) => void;
  updateSelectedReciterId: (reciterId: number) => void;
  toggleBookmark: (entry: BookmarkEntry) => void;
  saveNote: (verseKey: string, content: string) => void;
  updateHifz: (verseKey: string, status: HifzStatus) => void;
}

const UserSessionContext = createContext<UserSessionContextValue | null>(null);

export function UserSessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [syncingProfile, setSyncingProfile] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeSurahNumber, setActiveSurahNumber] = useState<number>(DEFAULT_SURAH);
  const [activeMushafPage, setActiveMushafPage] = useState<number>(DEFAULT_PAGE);
  const [translationKey, setTranslationKey] =
    useState<TranslationKey>(DEFAULT_TRANSLATION);
  const [selectedReciterId, setSelectedReciterId] = useState<number>(DEFAULT_RECITER);
  const [bookmarks, setBookmarks] = useState<BookmarkEntry[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [hifzMap, setHifzMap] = useState<Record<string, HifzStatus>>({});
  const [hifzRecords, setHifzRecords] = useState<Record<string, HifzRecord>>({});

  const profileEnsuredUidRef = useRef<string | null>(null);
  const translationRef = useRef<TranslationKey>(DEFAULT_TRANSLATION);
  const bookmarksRef = useRef<BookmarkEntry[]>([]);
  translationRef.current = translationKey;
  bookmarksRef.current = bookmarks;

  const resetLocalStateToFreshDefaults = useCallback(() => {
    setActiveSurahNumber(DEFAULT_SURAH);
    setActiveMushafPage(DEFAULT_PAGE);
    setTranslationKey(DEFAULT_TRANSLATION);
    setSelectedReciterId(DEFAULT_RECITER);
    setBookmarks([]);
    setNotes({});
    setHifzMap({});
    setHifzRecords({});
  }, []);

  // Remove legacy global localStorage keys so a new visitor never inherits previous sessions
  useEffect(() => {
    try {
      for (const k of LEGACY_SHARED_KEYS) {
        window.localStorage.removeItem(k);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    let unsubProfile: (() => void) | null = null;
    let unsubBookmarks: (() => void) | null = null;
    let unsubNotes: (() => void) | null = null;
    let unsubHifz: (() => void) | null = null;
    let cancelled = false;

    const cleanupListeners = () => {
      unsubProfile?.();
      unsubBookmarks?.();
      unsubNotes?.();
      unsubHifz?.();
      unsubProfile = null;
      unsubBookmarks = null;
      unsubNotes = null;
      unsubHifz = null;
    };

    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      cleanupListeners();
      profileEnsuredUidRef.current = null;
      setAuthError(null);
      resetLocalStateToFreshDefaults();
      setUser(nextUser);

      if (!nextUser) {
        setSyncingProfile(false);
        setAuthReady(true);
        return;
      }

      setSyncingProfile(true);
      const uid = nextUser.uid;
      const profilePath = `users/${uid}`;
      const profileRef = doc(db, 'users', uid);

      try {
        const snap = await getDoc(profileRef);
        if (cancelled) return;

        if (!snap.exists()) {
          await setDoc(profileRef, {
            userId: uid,
            activeSurahNumber: DEFAULT_SURAH,
            activeMushafPage: DEFAULT_PAGE,
            translationKey: DEFAULT_TRANSLATION,
            selectedReciterId: DEFAULT_RECITER,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        profileEnsuredUidRef.current = uid;
      } catch (err) {
        setSyncingProfile(false);
        setAuthReady(true);
        handleFirestoreError(err, OperationType.WRITE, profilePath);
      }

      if (cancelled) return;

      unsubProfile = onSnapshot(
        profileRef,
        (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            if (typeof data.activeSurahNumber === 'number') {
              setActiveSurahNumber(clampSurah(data.activeSurahNumber));
            }
            if (typeof data.activeMushafPage === 'number') {
              setActiveMushafPage(clampPage(data.activeMushafPage));
            }
            if (typeof data.translationKey === 'string') {
              setTranslationKey(sanitizeTranslationKey(data.translationKey));
            }
            if (typeof data.selectedReciterId === 'number') {
              setSelectedReciterId(clampReciter(data.selectedReciterId));
            }
          }
          setSyncingProfile(false);
          setAuthReady(true);
        },
        (err) => {
          setSyncingProfile(false);
          handleFirestoreError(err, OperationType.GET, profilePath);
        }
      );

      const bookmarksPath = `users/${uid}/bookmarks`;
      unsubBookmarks = onSnapshot(
        query(collection(db, 'users', uid, 'bookmarks'), where('userId', '==', uid)),
        (snap) => {
          const items: BookmarkEntry[] = [];
          snap.forEach((d) => {
            const data = d.data();
            const createdMs =
              typeof data.createdAt?.toMillis === 'function'
                ? data.createdAt.toMillis()
                : 0;
            items.push({
              verseKey: String(data.verseKey || ''),
              surahNumber: Number(data.surahNumber) || 1,
              surahName: String(data.surahName || ''),
              ayah: Number(data.ayah) || 1,
              arabic: String(data.arabic || ''),
              translation: String(data.translation || ''),
              savedAt: createdMs,
            });
          });
          items.sort((a, b) => b.savedAt - a.savedAt);
          setBookmarks(items);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, bookmarksPath)
      );

      const notesPath = `users/${uid}/notes`;
      unsubNotes = onSnapshot(
        query(collection(db, 'users', uid, 'notes'), where('userId', '==', uid)),
        (snap) => {
          const nextNotes: Record<string, string> = {};
          snap.forEach((d) => {
            const data = d.data();
            if (typeof data.verseKey === 'string' && typeof data.content === 'string') {
              nextNotes[data.verseKey] = data.content;
            }
          });
          setNotes(nextNotes);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, notesPath)
      );

      const hifzPath = `users/${uid}/hifz`;
      unsubHifz = onSnapshot(
        query(collection(db, 'users', uid, 'hifz'), where('userId', '==', uid)),
        (snap) => {
          const nextMap: Record<string, HifzStatus> = {};
          const nextRecords: Record<string, HifzRecord> = {};
          snap.forEach((d) => {
            const data = d.data();
            if (
              typeof data.verseKey === 'string' &&
              (data.status === 'needs_review' ||
                data.status === 'familiar' ||
                data.status === 'mastered')
            ) {
              const updatedMs =
                typeof data.updatedAt?.toMillis === 'function'
                  ? data.updatedAt.toMillis()
                  : typeof data.createdAt?.toMillis === 'function'
                    ? data.createdAt.toMillis()
                    : Date.now();
              nextMap[data.verseKey] = data.status;
              nextRecords[data.verseKey] = {
                status: data.status,
                updatedAt: updatedMs,
              };
            }
          });
          setHifzMap(nextMap);
          setHifzRecords(nextRecords);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, hifzPath)
      );
    });

    return () => {
      cancelled = true;
      cleanupListeners();
      unsubAuth();
    };
  }, [resetLocalStateToFreshDefaults]);

  const signInWithGoogle = useCallback(async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
    resetLocalStateToFreshDefaults();
  }, [resetLocalStateToFreshDefaults]);

  const patchProfile = useCallback(
    async (fields: {
      activeSurahNumber?: number;
      activeMushafPage?: number;
      translationKey?: TranslationKey;
      selectedReciterId?: number;
    }) => {
      const uid = auth.currentUser?.uid;
      if (!uid || profileEnsuredUidRef.current !== uid) return;
      const path = `users/${uid}`;
      try {
        await updateDoc(doc(db, 'users', uid), {
          ...fields,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    []
  );

  const updateActiveSurah = useCallback(
    (surahNumber: number, pageNumber?: number) => {
      const s = clampSurah(surahNumber);
      setActiveSurahNumber(s);
      if (pageNumber !== undefined) {
        const p = clampPage(pageNumber);
        setActiveMushafPage(p);
        void patchProfile({ activeSurahNumber: s, activeMushafPage: p });
      } else {
        void patchProfile({ activeSurahNumber: s });
      }
    },
    [patchProfile]
  );

  const updateActiveMushafPage = useCallback(
    (pageNumber: number) => {
      const p = clampPage(pageNumber);
      setActiveMushafPage(p);
      void patchProfile({ activeMushafPage: p });
    },
    [patchProfile]
  );

  const updateTranslationKey = useCallback(
    (next: TranslationKey | ((prev: TranslationKey) => TranslationKey)) => {
      const resolved =
        typeof next === 'function' ? next(translationRef.current) : next;
      const sanitized = sanitizeTranslationKey(resolved);
      if (sanitized === translationRef.current) return;
      setTranslationKey(sanitized);
      void patchProfile({ translationKey: sanitized });
    },
    [patchProfile]
  );

  const updateSelectedReciterId = useCallback(
    (reciterId: number) => {
      const r = clampReciter(reciterId);
      setSelectedReciterId(r);
      void patchProfile({ selectedReciterId: r });
    },
    [patchProfile]
  );

  const toggleBookmark = useCallback(
    (entry: BookmarkEntry) => {
      const docId = toVerseDocId(entry.verseKey);
      if (!docId) return;

      const removed = bookmarksRef.current.some(
        (b) => b.verseKey === entry.verseKey
      );
      setBookmarks((prev) =>
        removed
          ? prev.filter((b) => b.verseKey !== entry.verseKey)
          : [entry, ...prev]
      );

      const uid = auth.currentUser?.uid;
      if (!uid || profileEnsuredUidRef.current !== uid) return;

      const path = `users/${uid}/bookmarks/${docId}`;
      const ref = doc(db, 'users', uid, 'bookmarks', docId);
      void (async () => {
        try {
          if (removed) {
            await deleteDoc(ref);
          } else {
            await setDoc(ref, {
              userId: uid,
              verseKey: entry.verseKey.slice(0, 16),
              surahNumber: clampSurah(entry.surahNumber),
              surahName: (entry.surahName || 'Surah').slice(0, 120),
              ayah: Math.max(1, Math.min(286, Math.trunc(entry.ayah) || 1)),
              arabic: (entry.arabic || ' ').slice(0, 4000),
              translation: (entry.translation || '').slice(0, 4000),
              createdAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(
            err,
            removed ? OperationType.DELETE : OperationType.CREATE,
            path
          );
        }
      })();
    },
    []
  );

  const saveNote = useCallback((verseKey: string, content: string) => {
    const trimmed = content.trim().slice(0, 2000);
    const docId = toVerseDocId(verseKey);
    if (!docId) return;

    setNotes((prev) => {
      const next = { ...prev };
      if (!trimmed) {
        delete next[verseKey];
      } else {
        next[verseKey] = trimmed;
      }
      return next;
    });

    const uid = auth.currentUser?.uid;
    if (!uid || profileEnsuredUidRef.current !== uid) return;

    const path = `users/${uid}/notes/${docId}`;
    const ref = doc(db, 'users', uid, 'notes', docId);
    void (async () => {
      try {
        if (!trimmed) {
          await deleteDoc(ref);
        } else {
          const existingSnap = await getDoc(ref);
          if (existingSnap.exists()) {
            await updateDoc(ref, {
              content: trimmed,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(ref, {
              userId: uid,
              verseKey: verseKey.slice(0, 16),
              content: trimmed,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    })();
  }, []);

  const updateHifz = useCallback((verseKey: string, status: HifzStatus) => {
    const docId = toVerseDocId(verseKey);
    if (!docId) return;

    const now = Date.now();
    setHifzMap((prev) => ({ ...prev, [verseKey]: status }));
    setHifzRecords((prev) => ({
      ...prev,
      [verseKey]: { status, updatedAt: now },
    }));

    const uid = auth.currentUser?.uid;
    if (!uid || profileEnsuredUidRef.current !== uid) return;

    const path = `users/${uid}/hifz/${docId}`;
    const ref = doc(db, 'users', uid, 'hifz', docId);
    void (async () => {
      try {
        const existingSnap = await getDoc(ref);
        if (existingSnap.exists()) {
          await updateDoc(ref, {
            status,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            userId: uid,
            verseKey: verseKey.slice(0, 16),
            status,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    })();
  }, []);

  const resetMyProgress = useCallback(async () => {
    resetLocalStateToFreshDefaults();
    const uid = auth.currentUser?.uid;
    if (!uid || profileEnsuredUidRef.current !== uid) return;

    const profilePath = `users/${uid}`;
    try {
      const [bmSnap, notesSnap, hifzSnap] = await Promise.all([
        getDocs(query(collection(db, 'users', uid, 'bookmarks'), where('userId', '==', uid))),
        getDocs(query(collection(db, 'users', uid, 'notes'), where('userId', '==', uid))),
        getDocs(query(collection(db, 'users', uid, 'hifz'), where('userId', '==', uid))),
      ]);

      const allDocs = [...bmSnap.docs, ...notesSnap.docs, ...hifzSnap.docs];
      for (let i = 0; i < allDocs.length; i += 400) {
        const batch = writeBatch(db);
        for (const d of allDocs.slice(i, i + 400)) {
          batch.delete(d.ref);
        }
        await batch.commit();
      }

      await updateDoc(doc(db, 'users', uid), {
        activeSurahNumber: DEFAULT_SURAH,
        activeMushafPage: DEFAULT_PAGE,
        translationKey: DEFAULT_TRANSLATION,
        selectedReciterId: DEFAULT_RECITER,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, profilePath);
    }
  }, [resetLocalStateToFreshDefaults]);

  const value = useMemo<UserSessionContextValue>(
    () => ({
      user,
      authReady,
      signingIn,
      syncingProfile,
      authError,
      clearAuthError: () => setAuthError(null),
      signInWithGoogle,
      signOutUser,
      resetMyProgress,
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
    }),
    [
      user,
      authReady,
      signingIn,
      syncingProfile,
      authError,
      signInWithGoogle,
      signOutUser,
      resetMyProgress,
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
    ]
  );

  return (
    <UserSessionContext.Provider value={value}>
      {children}
    </UserSessionContext.Provider>
  );
}

export function useUserSession(): UserSessionContextValue {
  const ctx = useContext(UserSessionContext);
  if (!ctx) {
    throw new Error('useUserSession must be used within a UserSessionProvider');
  }
  return ctx;
}
