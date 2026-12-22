import { useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import {
  BarChart3,
  BookOpen,
  LayoutDashboard,
  ListOrdered,
  Lock,
  Plus,
  Settings,
} from 'lucide-react';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './firebase';
import type {
  AppView,
  Category,
  CurrencyCode,
  LanguageCode,
  SavingsGoal,
  TutorMessage,
  UserProfile,
  Wallet,
  Transaction,
} from './types';
import { TRANSLATIONS } from './i18n/translations';
import {
  createOnboardingAccount,
  fetchUserProfile,
  updateUserLanguage,
  updateUserProfileSettings,
} from './services/firestoreService';
import { convertCurrency } from './utils/currency';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { LoginScreen } from './components/LoginScreen';
import { OnboardingModal } from './components/OnboardingModal';
import { DashboardView } from './components/DashboardView';
import { QuickLogModal, type QuickLogTab } from './components/QuickLogModal';
import { LedgerView } from './components/LedgerView';
import { GoalsLiteracyView } from './components/GoalsLiteracyView';
import { InsightsView } from './components/InsightsView';
import { SettingsView } from './components/SettingsView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { AppLockScreen } from './components/AppLockScreen';
import {
  getAutoLockDelayMs,
  loadAppLockConfig,
  type AppLockConfig,
} from './utils/appLock';

function FinCraftApp() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [language, setLanguage] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('fincraft_lang');
    return saved === 'kn' || saved === 'hi' ? saved : 'en';
  });

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [creatingAccount, setCreatingAccount] = useState(false);
  const [asyncError, setAsyncError] = useState<Error | null>(null);

  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [tutorMessages, setTutorMessages] = useState<TutorMessage[]>([]);

  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [ledgerSubTab, setLedgerSubTab] = useState<string | undefined>(undefined);

  const [quickLogOpen, setQuickLogOpen] = useState(false);
  const [quickLogTab, setQuickLogTab] = useState<QuickLogTab>('manual');

  const [pendingSync, setPendingSync] = useState(false);
  const pendingMapRef = useRef<Record<string, boolean>>({});
  const markPending = (key: string, hasPending: boolean) => {
    if (pendingMapRef.current[key] === hasPending) return;
    pendingMapRef.current[key] = hasPending;
    setPendingSync(Object.values(pendingMapRef.current).some(Boolean));
  };

  const [lockConfig, setLockConfig] = useState<AppLockConfig | null>(null);
  const [isAppLocked, setIsAppLocked] = useState(false);
  const hiddenAtRef = useRef<number | null>(null);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const storedLock = loadAppLockConfig(firebaseUser.uid);
        setLockConfig(storedLock);
        setIsAppLocked(Boolean(storedLock?.enabled));
      } else {
        setLockConfig(null);
        setIsAppLocked(false);
        setProfile(null);
        setProfileLoaded(false);
        setWallets([]);
        setCategories([]);
        setTransactions([]);
        setGoals([]);
        setTutorMessages([]);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Auto-lock when returning from background according to configured delay
  useEffect(() => {
    if (!lockConfig?.enabled) return;
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAtRef.current = Date.now();
      } else if (document.visibilityState === 'visible') {
        const hiddenAt = hiddenAtRef.current;
        hiddenAtRef.current = null;
        if (hiddenAt !== null) {
          const delayMs = getAutoLockDelayMs(lockConfig.autoLockDelay);
          if (Date.now() - hiddenAt >= delayMs) {
            setIsAppLocked(true);
          }
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [lockConfig?.enabled, lockConfig?.autoLockDelay]);

  // User profile listener
  useEffect(() => {
    if (!authReady || !user) return;
    const uid = user.uid;
    const path = `users/${uid}`;
    const unsub = onSnapshot(
      doc(db, 'users', uid),
      { includeMetadataChanges: true },
      (snap) => {
        markPending('profile', snap.metadata.hasPendingWrites);
        if (snap.exists()) {
          setProfileLoaded(true);
          const data = snap.data() as UserProfile;
          setProfile(data);
          if (data.language) {
            setLanguage(data.language);
            localStorage.setItem('fincraft_lang', data.language);
          }
          setShowOnboarding(false);
        } else if (!snap.metadata.fromCache || (typeof navigator !== 'undefined' && !navigator.onLine)) {
          setProfileLoaded(true);
          setProfile(null);
          setShowOnboarding(true);
        }
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.GET, path);
        } catch (wrapped) {
          setAsyncError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    );
    return () => {
      markPending('profile', false);
      unsub();
    };
  }, [authReady, user]);

  // Subcollection listeners once profile exists
  const uid = user?.uid;
  const hasProfile = Boolean(profile?.onboardingComplete);

  useEffect(() => {
    if (!authReady || !uid || !hasProfile) return;

    const captureSnapshotError = (err: unknown, op: OperationType, path: string) => {
      try {
        handleFirestoreError(err, op, path);
      } catch (wrapped) {
        setAsyncError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    };

    const wPath = `users/${uid}/wallets`;
    const unsubWallets = onSnapshot(
      query(collection(db, wPath), where('ownerId', '==', uid), limit(25)),
      { includeMetadataChanges: true },
      (snap) => {
        markPending('wallets', snap.metadata.hasPendingWrites);
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Wallet, 'id'>) }));
        setWallets(list);
      },
      (err) => captureSnapshotError(err, OperationType.LIST, wPath)
    );

    const cPath = `users/${uid}/categories`;
    const unsubCategories = onSnapshot(
      query(collection(db, cPath), where('ownerId', '==', uid), limit(30)),
      { includeMetadataChanges: true },
      (snap) => {
        markPending('categories', snap.metadata.hasPendingWrites);
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }));
        setCategories(list);
      },
      (err) => captureSnapshotError(err, OperationType.LIST, cPath)
    );

    const tPath = `users/${uid}/transactions`;
    const unsubTx = onSnapshot(
      query(collection(db, tPath), where('ownerId', '==', uid), limit(200)),
      { includeMetadataChanges: true },
      (snap) => {
        markPending('transactions', snap.metadata.hasPendingWrites);
        const list = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Transaction, 'id'>) }))
          .sort((a, b) => {
            const cmp = b.date.localeCompare(a.date);
            if (cmp !== 0) return cmp;
            const aTime = a.createdAt ? a.createdAt.toMillis() : Number.MAX_SAFE_INTEGER;
            const bTime = b.createdAt ? b.createdAt.toMillis() : Number.MAX_SAFE_INTEGER;
            return bTime - aTime;
          });
        setTransactions(list);
      },
      (err) => captureSnapshotError(err, OperationType.LIST, tPath)
    );

    const gPath = `users/${uid}/goals`;
    const unsubGoals = onSnapshot(
      query(collection(db, gPath), where('ownerId', '==', uid), limit(30)),
      { includeMetadataChanges: true },
      (snap) => {
        markPending('goals', snap.metadata.hasPendingWrites);
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SavingsGoal, 'id'>) }));
        setGoals(list);
      },
      (err) => captureSnapshotError(err, OperationType.LIST, gPath)
    );

    const mPath = `users/${uid}/tutorMessages`;
    const unsubMessages = onSnapshot(
      query(collection(db, mPath), where('ownerId', '==', uid), limit(50)),
      { includeMetadataChanges: true },
      (snap) => {
        markPending('tutorMessages', snap.metadata.hasPendingWrites);
        const list = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<TutorMessage, 'id'>) }))
          .sort((a, b) => {
            const aTime = a.createdAt ? a.createdAt.toMillis() : Number.MAX_SAFE_INTEGER;
            const bTime = b.createdAt ? b.createdAt.toMillis() : Number.MAX_SAFE_INTEGER;
            return aTime - bTime;
          });
        setTutorMessages(list);
      },
      (err) => captureSnapshotError(err, OperationType.LIST, mPath)
    );

    return () => {
      markPending('wallets', false);
      markPending('categories', false);
      markPending('transactions', false);
      markPending('goals', false);
      markPending('tutorMessages', false);
      unsubWallets();
      unsubCategories();
      unsubTx();
      unsubGoals();
      unsubMessages();
    };
  }, [authReady, uid, hasProfile]);

  const extractFriendlyError = (err: unknown, fallback: string): string => {
    const raw = err instanceof Error ? err.message : String(err);
    if (raw.includes('auth/popup-blocked')) {
      return 'Sign-in popup was blocked by your browser. Please allow popups and try again.';
    }
    if (raw.includes('auth/popup-closed-by-user')) {
      return 'Sign-in popup was closed before finishing. Please try again.';
    }
    if (raw.includes('auth/unauthorized-domain')) {
      return 'This domain is not authorized for Google Sign-In in Firebase Authentication.';
    }
    try {
      const parsed = JSON.parse(raw);
      if (parsed?.error) return String(parsed.error);
    } catch {
      // Not JSON
    }
    return raw || fallback;
  };

  const handleLanguageChange = async (nextLang: LanguageCode) => {
    setLanguage(nextLang);
    localStorage.setItem('fincraft_lang', nextLang);
    if (user && profile) {
      try {
        await updateUserLanguage(user.uid, nextLang);
      } catch (err) {
        console.error('Failed to persist language preference:', err);
      }
    }
  };

  const handleSignInWithGoogle = async () => {
    setAuthError(null);
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setAuthError(TRANSLATIONS[language].offlineSignInUnavailable);
      return;
    }
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(extractFriendlyError(err, 'Google Sign-In failed.'));
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleOnboardingSubmit = async (data: {
    name: string;
    primaryCurrency: CurrencyCode;
    monthlyIncome: number;
    monthlyBudget: number;
    language: LanguageCode;
    photoUrl?: string;
  }) => {
    try {
      let activeUser = auth.currentUser;
      if (!activeUser) {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          throw new Error(TRANSLATIONS[language].offlineSignInUnavailable);
        }
        const cred = await signInWithPopup(auth, googleProvider);
        activeUser = cred.user;
      }
      setCreatingAccount(true);
      const existingProfile = await fetchUserProfile(activeUser.uid);
      if (existingProfile) {
        await updateUserProfileSettings(activeUser.uid, {
          name: data.name,
          primaryCurrency: data.primaryCurrency,
          monthlyIncome: data.monthlyIncome,
          monthlyBudget: data.monthlyBudget,
          language: data.language,
          photoUrl: data.photoUrl || existingProfile.photoUrl || activeUser.photoURL || '',
          onboardingComplete: true,
        });
      } else {
        await createOnboardingAccount({
          uid: activeUser.uid,
          email: activeUser.email || `${activeUser.uid}@fincraft.app`,
          name: data.name,
          primaryCurrency: data.primaryCurrency,
          monthlyIncome: data.monthlyIncome,
          monthlyBudget: data.monthlyBudget,
          language: data.language,
          photoUrl: data.photoUrl || activeUser.photoURL || '',
        });
      }
      setLanguage(data.language);
      localStorage.setItem('fincraft_lang', data.language);
      setShowOnboarding(false);
    } catch (err) {
      throw new Error(extractFriendlyError(err, 'Unable to create account.'));
    } finally {
      setCreatingAccount(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setIsAppLocked(false);
      hiddenAtRef.current = null;
      setActiveView('dashboard');
    } catch (err) {
      setAuthError(extractFriendlyError(err, 'Unable to sign out.'));
    }
  };

  if (asyncError) {
    throw asyncError;
  }

  const t = TRANSLATIONS[language];

  if (!authReady || (user && (creatingAccount || !profileLoaded))) {
    return (
      <div className="relative min-h-screen flex items-center justify-center p-6">
        <AmbientBackdrop />
        <div className="glass-card rounded-2xl px-6 py-5 text-sm font-medium text-slate-700">
          {t.loadingWorkspace}
        </div>
      </div>
    );
  }

  // Signed out -> Login Screen + Create Account Onboarding Modal
  if (!user) {
    return (
      <div className="relative min-h-screen">
        <AmbientBackdrop />
        <LoginScreen
          language={language}
          onLanguageChange={handleLanguageChange}
          onSignInWithGoogle={handleSignInWithGoogle}
          onOpenCreateAccount={() => {
            setAuthError(null);
            setShowOnboarding(true);
          }}
          authError={authError}
          authBusy={authBusy}
        />
        <OnboardingModal
          isOpen={showOnboarding}
          isSignedInAlready={false}
          language={language}
          onLanguageChange={handleLanguageChange}
          onClose={() => setShowOnboarding(false)}
          onSubmit={handleOnboardingSubmit}
        />
        <OfflineIndicator language={language} pendingSync={false} />
      </div>
    );
  }

  // Signed in but needs onboarding profile setup
  if (!profile) {
    return (
      <div className="relative min-h-screen flex items-center justify-center p-6">
        <AmbientBackdrop />
        <OnboardingModal
          isOpen={true}
          isSignedInAlready={true}
          initialName={user.displayName || ''}
          initialPhotoUrl={user.photoURL || ''}
          language={language}
          onLanguageChange={handleLanguageChange}
          onClose={() => {}}
          onSubmit={handleOnboardingSubmit}
        />
      </div>
    );
  }

  const now = new Date();
  const currentMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const monthSpent = transactions
    .filter((tx) => tx.date.startsWith(currentMonthPrefix) && tx.type === 'expense')
    .reduce((s, tx) => s + tx.amountInPrimary, 0);
  const totalNetBalance = wallets.reduce(
    (sum, w) => sum + convertCurrency(w.balance, w.currency, profile.primaryCurrency),
    0
  );

  const navItems: Array<{ id: AppView; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'dashboard', label: t.navDashboard, icon: LayoutDashboard },
    { id: 'ledger', label: t.navLedger, icon: ListOrdered },
    { id: 'goals', label: t.navGoals, icon: BookOpen },
    { id: 'insights', label: t.navInsights, icon: BarChart3 },
    { id: 'settings', label: t.navSettings, icon: Settings },
  ];

  const openQuickLog = (tab: QuickLogTab = 'manual') => {
    setQuickLogTab(tab);
    setQuickLogOpen(true);
  };

  const avatarUrl = profile.photoUrl || user.photoURL || '';
  const avatarInitials = (profile.name || 'F').trim().slice(0, 2).toUpperCase();

  // Do not mount sensitive financial workspace behind the lock screen
  if (lockConfig?.enabled && isAppLocked) {
    return (
      <div className="relative min-h-screen">
        <AmbientBackdrop />
        <AppLockScreen
          profile={profile}
          avatarUrl={avatarUrl}
          config={lockConfig}
          language={profile.language}
          onUnlock={(updated) => {
            if (updated) setLockConfig(updated);
            hiddenAtRef.current = null;
            setIsAppLocked(false);
          }}
          onConfigUpdate={(updated) => setLockConfig(updated)}
          onSignOut={handleSignOut}
        />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen flex flex-col pb-20 md:pb-10">
      <AmbientBackdrop />
      {/* Top Bar Contract: Brand — Nav Links — Primary Action + Language Switcher */}
      <header className="sticky top-0 z-30 bg-white/75 backdrop-blur-xl border-b border-emerald-900/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 md:gap-8">
          {/* Zone 1: Single-line brand */}
          <button
            type="button"
            onClick={() => setActiveView('dashboard')}
            className="text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-display cursor-pointer"
          >
            {t.appName}
          </button>

          {/* Zone 2: Clean single-line nav links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setLedgerSubTab(undefined);
                    setActiveView(item.id);
                  }}
                  className={`text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 ${
                    active
                      ? 'text-emerald-700 border-emerald-600'
                      : 'text-slate-600 border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Language Switcher + Install App + Primary Action + Profile Avatar */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton language={profile.language} compact />
            <LanguageSwitcher
              language={profile.language}
              onChange={handleLanguageChange}
              compact
            />
            {lockConfig?.enabled && (
              <button
                type="button"
                onClick={() => {
                  setQuickLogOpen(false);
                  setIsAppLocked(true);
                }}
                aria-label={t.appLockLockNow}
                title={t.appLockLockNow}
                className="w-9 h-9 rounded-xl border border-emerald-200/80 bg-white/80 text-emerald-700 hover:bg-emerald-50 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <Lock className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => openQuickLog('manual')}
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{t.quickLog}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveView('settings')}
              className="w-9 h-9 rounded-xl overflow-hidden bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center text-xs font-bold shrink-0 border border-white shadow-xs hover:ring-2 hover:ring-emerald-500/40 transition-all cursor-pointer"
              aria-label={t.navSettings}
              title={profile.name}
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{avatarInitials}</span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeView === 'dashboard' && (
          <DashboardView
            profile={profile}
            wallets={wallets}
            categories={categories}
            transactions={transactions}
            onOpenQuickLog={openQuickLog}
            onNavigate={(view, sub) => {
              setLedgerSubTab(sub);
              setActiveView(view);
            }}
          />
        )}

        {activeView === 'ledger' && (
          <LedgerView
            profile={profile}
            wallets={wallets}
            categories={categories}
            transactions={transactions}
            initialSubTab={ledgerSubTab}
            onOpenQuickLog={() => openQuickLog('manual')}
          />
        )}

        {activeView === 'goals' && (
          <GoalsLiteracyView
            profile={profile}
            wallets={wallets}
            goals={goals}
            tutorMessages={tutorMessages}
            monthSpent={monthSpent}
            totalNetBalance={totalNetBalance}
          />
        )}

        {activeView === 'insights' && (
          <InsightsView
            profile={profile}
            wallets={wallets}
            categories={categories}
            transactions={transactions}
          />
        )}

        {activeView === 'settings' && (
          <SettingsView
            profile={profile}
            onLanguageChange={handleLanguageChange}
            onSignOut={handleSignOut}
            lockConfig={lockConfig}
            onLockConfigChange={(cfg) => {
              setLockConfig(cfg);
              if (!cfg?.enabled) {
                setIsAppLocked(false);
              }
            }}
            onLockNow={() => {
              setQuickLogOpen(false);
              setIsAppLocked(true);
            }}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar (under 15% mobile height) */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/90 backdrop-blur-xl border-t border-slate-200 px-2 py-1.5 grid grid-cols-5 gap-1"
        aria-label="Mobile navigation"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setLedgerSubTab(undefined);
                setActiveView(item.id);
              }}
              className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-semibold transition-colors cursor-pointer ${
                active ? 'text-emerald-700 bg-emerald-50/80' : 'text-slate-600'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5 shrink-0" />
              <span className="truncate max-w-full px-1">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Quick Log Studio Modal */}
      <QuickLogModal
        isOpen={quickLogOpen}
        initialTab={quickLogTab}
        uid={profile.uid}
        language={profile.language}
        primaryCurrency={profile.primaryCurrency}
        wallets={wallets}
        categories={categories}
        onClose={() => setQuickLogOpen(false)}
      />

      {/* Offline & Sync Queue Indicator */}
      <OfflineIndicator language={profile.language} pendingSync={pendingSync} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FinCraftApp />
    </ErrorBoundary>
  );
}
