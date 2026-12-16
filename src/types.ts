import type { Timestamp } from 'firebase/firestore';

export type LanguageCode = 'en' | 'kn' | 'hi';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'SGD' | 'JPY';

export type TransactionSource = 'manual' | 'voice' | 'sms' | 'receipt';

export type TransactionType = 'expense' | 'income';

export type AppView = 'dashboard' | 'ledger' | 'goals' | 'insights' | 'settings';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  primaryCurrency: CurrencyCode;
  monthlyIncome: number;
  monthlyBudget: number;
  language: LanguageCode;
  photoUrl?: string;
  completedLessons: string[];
  onboardingComplete: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Wallet {
  id: string;
  ownerId: string;
  name: string;
  currency: CurrencyCode;
  balance: number;
  institution: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Category {
  id: string;
  ownerId: string;
  name: string;
  type: TransactionType;
  budgetLimit: number;
  color: string;
  icon: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Transaction {
  id: string;
  ownerId: string;
  type: TransactionType;
  amount: number;
  currency: CurrencyCode;
  amountInPrimary: number;
  category: string;
  merchant: string;
  note: string;
  walletId: string;
  source: TransactionSource;
  date: string; // YYYY-MM-DD
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface SavingsGoal {
  id: string;
  ownerId: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  currency: CurrencyCode;
  targetDate: string;
  category: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface TutorMessage {
  id: string;
  ownerId: string;
  role: 'user' | 'assistant';
  text: string;
  language: LanguageCode;
  createdAt?: Timestamp;
}

export interface FraudAssessment {
  riskLevel: 'safe' | 'caution' | 'high_risk';
  score: number;
  verdictTitle: string;
  summary: string;
  redFlags: string[];
  safeNextSteps: string[];
}
