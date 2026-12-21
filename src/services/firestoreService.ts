import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
  increment,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  Category,
  CurrencyCode,
  LanguageCode,
  SavingsGoal,
  Transaction,
  TransactionSource,
  TransactionType,
  UserProfile,
  Wallet,
} from '../types';
import { convertCurrency } from '../utils/currency';

function safeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`;
}

async function commitWrite(
  writePromise: Promise<void>,
  operationType: OperationType,
  path: string
): Promise<void> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    // Firestore persists the write synchronously to IndexedDB before awaiting server ACK.
    writePromise.catch((err) => {
      console.error('Queued offline Firestore write failed on sync:', operationType, path, err);
    });
    return;
  }
  try {
    await writePromise;
  } catch (err) {
    handleFirestoreError(err, operationType, path);
  }
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as UserProfile;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function createOnboardingAccount(params: {
  uid: string;
  email: string;
  name: string;
  primaryCurrency: CurrencyCode;
  monthlyIncome: number;
  monthlyBudget: number;
  language: LanguageCode;
  photoUrl?: string;
}): Promise<void> {
  const path = `users/${params.uid}`;
  try {
    const batch = writeBatch(db);
    const userRef = doc(db, 'users', params.uid);
    const cleanPhoto =
      typeof params.photoUrl === 'string' && params.photoUrl.length <= 60000
        ? params.photoUrl
        : '';

    batch.set(userRef, {
      uid: params.uid,
      name: params.name.trim().slice(0, 80) || 'FinCraft User',
      email: params.email.trim().slice(0, 160),
      primaryCurrency: params.primaryCurrency,
      monthlyIncome: Math.max(0, Number(params.monthlyIncome) || 0),
      monthlyBudget: Math.max(0, Number(params.monthlyBudget) || 0),
      language: params.language,
      photoUrl: cleanPhoto,
      completedLessons: [],
      onboardingComplete: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Primary wallet + 1 secondary travel/global wallet
    const primaryWalletId = safeId('wal');
    const secondaryCurrency: CurrencyCode = params.primaryCurrency === 'USD' ? 'EUR' : 'USD';
    const secondaryWalletId = safeId('wal');

    batch.set(doc(db, 'users', params.uid, 'wallets', primaryWalletId), {
      ownerId: params.uid,
      name: `Main ${params.primaryCurrency}`,
      currency: params.primaryCurrency,
      balance: Math.max(0, Number(params.monthlyIncome) || 0),
      institution: 'Primary Account',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'users', params.uid, 'wallets', secondaryWalletId), {
      ownerId: params.uid,
      name: `${secondaryCurrency} Global`,
      currency: secondaryCurrency,
      balance: 0,
      institution: 'Multi-Currency Card',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const budgetBase = Math.max(1000, Number(params.monthlyBudget) || 20000);
    const defaultCategories: Array<{
      name: string;
      type: TransactionType;
      ratio: number;
      color: string;
      icon: string;
    }> = [
      { name: 'Food & Dining', type: 'expense', ratio: 0.25, color: '#059669', icon: 'utensils' },
      { name: 'Groceries', type: 'expense', ratio: 0.2, color: '#0ea5e9', icon: 'shopping-bag' },
      { name: 'Transport', type: 'expense', ratio: 0.12, color: '#6366f1', icon: 'car' },
      { name: 'Bills & Utilities', type: 'expense', ratio: 0.22, color: '#f59e0b', icon: 'zap' },
      { name: 'Shopping', type: 'expense', ratio: 0.12, color: '#ec4899', icon: 'tag' },
      { name: 'Health', type: 'expense', ratio: 0.09, color: '#14b8a6', icon: 'heart' },
      { name: 'Salary', type: 'income', ratio: 0, color: '#10b981', icon: 'briefcase' },
    ];

    for (const cat of defaultCategories) {
      const catId = safeId('cat');
      batch.set(doc(db, 'users', params.uid, 'categories', catId), {
        ownerId: params.uid,
        name: cat.name,
        type: cat.type,
        budgetLimit: cat.type === 'expense' ? Math.round(budgetBase * cat.ratio) : 0,
        color: cat.color,
        icon: cat.icon,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await commitWrite(batch.commit(), OperationType.WRITE, path);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function updateUserProfileSettings(
  uid: string,
  updates: Partial<
    Pick<
      UserProfile,
      'name' | 'primaryCurrency' | 'monthlyIncome' | 'monthlyBudget' | 'language' | 'photoUrl' | 'onboardingComplete'
    >
  >
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.name !== undefined) payload.name = updates.name.trim().slice(0, 80);
    if (updates.primaryCurrency !== undefined) payload.primaryCurrency = updates.primaryCurrency;
    if (updates.monthlyIncome !== undefined) payload.monthlyIncome = Math.max(0, Number(updates.monthlyIncome) || 0);
    if (updates.monthlyBudget !== undefined) payload.monthlyBudget = Math.max(0, Number(updates.monthlyBudget) || 0);
    if (updates.language !== undefined) payload.language = updates.language;
    if (updates.photoUrl !== undefined) {
      payload.photoUrl = updates.photoUrl.length <= 60000 ? updates.photoUrl : '';
    }
    if (updates.onboardingComplete !== undefined) payload.onboardingComplete = updates.onboardingComplete;
    await commitWrite(updateDoc(doc(db, 'users', uid), payload), OperationType.UPDATE, path);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateUserLanguage(uid: string, language: LanguageCode): Promise<void> {
  const path = `users/${uid}`;
  await commitWrite(
    updateDoc(doc(db, 'users', uid), {
      language,
      updatedAt: serverTimestamp(),
    }),
    OperationType.UPDATE,
    path
  );
}

export async function markLessonCompleted(uid: string, currentLessons: string[], lessonId: string): Promise<void> {
  const path = `users/${uid}`;
  if (currentLessons.includes(lessonId)) return;
  const next = [...currentLessons, lessonId].slice(0, 20);
  await commitWrite(
    updateDoc(doc(db, 'users', uid), {
      completedLessons: next,
      updatedAt: serverTimestamp(),
    }),
    OperationType.UPDATE,
    path
  );
}

export async function addWallet(
  uid: string,
  data: { name: string; currency: CurrencyCode; balance: number; institution: string }
): Promise<void> {
  const id = safeId('wal');
  const path = `users/${uid}/wallets/${id}`;
  await commitWrite(
    setDoc(doc(db, 'users', uid, 'wallets', id), {
      ownerId: uid,
      name: data.name.trim().slice(0, 60),
      currency: data.currency,
      balance: Number(data.balance) || 0,
      institution: data.institution.trim().slice(0, 60),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
    OperationType.CREATE,
    path
  );
}

export async function updateWallet(
  uid: string,
  walletId: string,
  data: { name: string; currency: CurrencyCode; balance: number; institution: string }
): Promise<void> {
  const path = `users/${uid}/wallets/${walletId}`;
  await commitWrite(
    updateDoc(doc(db, 'users', uid, 'wallets', walletId), {
      name: data.name.trim().slice(0, 60),
      currency: data.currency,
      balance: Number(data.balance) || 0,
      institution: data.institution.trim().slice(0, 60),
      updatedAt: serverTimestamp(),
    }),
    OperationType.UPDATE,
    path
  );
}

export async function removeWallet(uid: string, walletId: string): Promise<void> {
  const path = `users/${uid}/wallets/${walletId}`;
  await commitWrite(deleteDoc(doc(db, 'users', uid, 'wallets', walletId)), OperationType.DELETE, path);
}

export async function addCategory(
  uid: string,
  data: { name: string; type: TransactionType; budgetLimit: number; color: string; icon: string }
): Promise<void> {
  const id = safeId('cat');
  const path = `users/${uid}/categories/${id}`;
  await commitWrite(
    setDoc(doc(db, 'users', uid, 'categories', id), {
      ownerId: uid,
      name: data.name.trim().slice(0, 50),
      type: data.type,
      budgetLimit: Math.max(0, Number(data.budgetLimit) || 0),
      color: data.color.slice(0, 20) || '#059669',
      icon: data.icon.slice(0, 30) || 'tag',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
    OperationType.CREATE,
    path
  );
}

export async function updateCategoryLimit(uid: string, category: Category, budgetLimit: number): Promise<void> {
  const path = `users/${uid}/categories/${category.id}`;
  await commitWrite(
    updateDoc(doc(db, 'users', uid, 'categories', category.id), {
      budgetLimit: Math.max(0, Number(budgetLimit) || 0),
      updatedAt: serverTimestamp(),
    }),
    OperationType.UPDATE,
    path
  );
}

export async function removeCategory(uid: string, categoryId: string): Promise<void> {
  const path = `users/${uid}/categories/${categoryId}`;
  await commitWrite(deleteDoc(doc(db, 'users', uid, 'categories', categoryId)), OperationType.DELETE, path);
}

export async function createTransaction(params: {
  uid: string;
  primaryCurrency: CurrencyCode;
  wallets: Wallet[];
  type: TransactionType;
  amount: number;
  currency: CurrencyCode;
  category: string;
  merchant: string;
  note: string;
  walletId: string;
  source: TransactionSource;
  date: string;
}): Promise<void> {
  const txId = safeId('tx');
  const path = `users/${params.uid}/transactions/${txId}`;
  try {
    const cleanAmount = Math.max(0.01, Number(params.amount) || 0);
    const amountInPrimary = Math.max(
      0.01,
      convertCurrency(cleanAmount, params.currency, params.primaryCurrency)
    );

    const batch = writeBatch(db);
    const txRef = doc(db, 'users', params.uid, 'transactions', txId);

    batch.set(txRef, {
      ownerId: params.uid,
      type: params.type,
      amount: cleanAmount,
      currency: params.currency,
      amountInPrimary,
      category: params.category.trim().slice(0, 50) || 'Other',
      merchant: params.merchant.trim().slice(0, 80) || 'Transaction',
      note: params.note.trim().slice(0, 240),
      walletId: params.walletId,
      source: params.source,
      date: /^\d{4}-\d{2}-\d{2}$/.test(params.date) ? params.date : new Date().toISOString().slice(0, 10),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const targetWallet = params.wallets.find((w) => w.id === params.walletId);
    if (targetWallet) {
      const deltaInWalletCurrency = convertCurrency(cleanAmount, params.currency, targetWallet.currency);
      const signedDelta = params.type === 'income' ? deltaInWalletCurrency : -deltaInWalletCurrency;
      batch.update(doc(db, 'users', params.uid, 'wallets', targetWallet.id), {
        balance: increment(signedDelta),
        updatedAt: serverTimestamp(),
      });
    }

    await commitWrite(batch.commit(), OperationType.CREATE, path);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function removeTransaction(
  uid: string,
  tx: Transaction,
  wallets: Wallet[]
): Promise<void> {
  const path = `users/${uid}/transactions/${tx.id}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'users', uid, 'transactions', tx.id));

    const targetWallet = wallets.find((w) => w.id === tx.walletId);
    if (targetWallet) {
      const deltaInWalletCurrency = convertCurrency(tx.amount, tx.currency, targetWallet.currency);
      const reverseDelta = tx.type === 'income' ? -deltaInWalletCurrency : deltaInWalletCurrency;
      batch.update(doc(db, 'users', uid, 'wallets', targetWallet.id), {
        balance: increment(reverseDelta),
        updatedAt: serverTimestamp(),
      });
    }

    await commitWrite(batch.commit(), OperationType.DELETE, path);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function addSavingsGoal(
  uid: string,
  data: {
    title: string;
    targetAmount: number;
    currency: CurrencyCode;
    targetDate: string;
    category: string;
  }
): Promise<void> {
  const id = safeId('goal');
  const path = `users/${uid}/goals/${id}`;
  await commitWrite(
    setDoc(doc(db, 'users', uid, 'goals', id), {
      ownerId: uid,
      title: data.title.trim().slice(0, 80),
      targetAmount: Math.max(1, Number(data.targetAmount) || 100),
      currentAmount: 0,
      currency: data.currency,
      targetDate: data.targetDate.slice(0, 10),
      category: data.category.trim().slice(0, 40) || 'Savings',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
    OperationType.CREATE,
    path
  );
}

export async function contributeToGoal(params: {
  uid: string;
  goal: SavingsGoal;
  amount: number;
  wallet?: Wallet;
}): Promise<void> {
  const path = `users/${params.uid}/goals/${params.goal.id}`;
  try {
    const addAmt = Math.max(0.01, Number(params.amount) || 0);
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', params.uid, 'goals', params.goal.id), {
      currentAmount: increment(addAmt),
      updatedAt: serverTimestamp(),
    });

    if (params.wallet) {
      const deductInWallet = convertCurrency(addAmt, params.goal.currency, params.wallet.currency);
      batch.update(doc(db, 'users', params.uid, 'wallets', params.wallet.id), {
        balance: increment(-deductInWallet),
        updatedAt: serverTimestamp(),
      });
    }

    await commitWrite(batch.commit(), OperationType.UPDATE, path);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function removeSavingsGoal(uid: string, goalId: string): Promise<void> {
  const path = `users/${uid}/goals/${goalId}`;
  await commitWrite(deleteDoc(doc(db, 'users', uid, 'goals', goalId)), OperationType.DELETE, path);
}

export async function saveTutorMessage(
  uid: string,
  role: 'user' | 'assistant',
  text: string,
  language: LanguageCode
): Promise<void> {
  const id = safeId('msg');
  const path = `users/${uid}/tutorMessages/${id}`;
  await commitWrite(
    setDoc(doc(db, 'users', uid, 'tutorMessages', id), {
      ownerId: uid,
      role,
      text: text.trim().slice(0, 4000),
      language,
      createdAt: serverTimestamp(),
    }),
    OperationType.CREATE,
    path
  );
}

export async function clearTutorMessages(uid: string, messageIds: string[]): Promise<void> {
  const path = `users/${uid}/tutorMessages`;
  try {
    const batch = writeBatch(db);
    for (const id of messageIds.slice(0, 100)) {
      batch.delete(doc(db, 'users', uid, 'tutorMessages', id));
    }
    await commitWrite(batch.commit(), OperationType.DELETE, path);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
