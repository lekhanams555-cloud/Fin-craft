import type { LanguageCode } from '../types';

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: 'English',
  kn: 'ಕನ್ನಡ',
  hi: 'हिन्दी',
};

export interface Translations {
  appName: string;
  tagline: string;
  loginHeadline: string;
  loginSubtitle: string;
  signInWithGoogle: string;
  createNewAccount: string;
  loginFeature1Title: string;
  loginFeature1Desc: string;
  loginFeature2Title: string;
  loginFeature2Desc: string;
  loginFeature3Title: string;
  loginFeature3Desc: string;
  onboardingTitle: string;
  onboardingSubtitle: string;
  fullName: string;
  primaryCurrency: string;
  monthlyIncome: string;
  monthlyBudget: string;
  preferredLanguage: string;
  createAccountAndContinue: string;
  saveProfileAndContinue: string;
  cancel: string;
  save: string;
  saving: string;
  delete: string;
  edit: string;
  close: string;
  navDashboard: string;
  navLedger: string;
  navGoals: string;
  navInsights: string;
  navSettings: string;
  quickLog: string;
  totalNetBalance: string;
  convertedTo: string;
  thisMonthIncome: string;
  thisMonthSpent: string;
  safeToSpendToday: string;
  daysLeftInMonth: string;
  perDayRemaining: string;
  statusOnTrack: string;
  statusWatchPace: string;
  statusOverBudget: string;
  monthlyBudgetPulse: string;
  ofMonthlyBudget: string;
  remainingThisMonth: string;
  overBudgetBy: string;
  alertApproachingLimit: string;
  alertExceededLimit: string;
  alertCategoryLimit: string;
  multiCurrencyWallets: string;
  manageAccounts: string;
  addWallet: string;
  recentActivity: string;
  viewAllLedger: string;
  noTransactionsYet: string;
  logFirstTransaction: string;
  quickLogToolsTitle: string;
  tabManual: string;
  tabVoice: string;
  tabSms: string;
  tabReceipt: string;
  expense: string;
  income: string;
  amount: string;
  currency: string;
  walletAccount: string;
  category: string;
  merchantPayee: string;
  date: string;
  noteOptional: string;
  addTransaction: string;
  voicePromptHint: string;
  startListening: string;
  stopListening: string;
  listeningNow: string;
  voiceNotSupported: string;
  parseWithAi: string;
  parsing: string;
  trySamplePrompt: string;
  smsPasteLabel: string;
  smsPastePlaceholder: string;
  parseSms: string;
  trySampleSms: string;
  uploadReceiptLabel: string;
  uploadReceiptHint: string;
  scanReceipt: string;
  scanning: string;
  reviewParsedEntry: string;
  confirmAndSave: string;
  ledgerTitle: string;
  ledgerSubtitle: string;
  subTabTransactions: string;
  subTabCategories: string;
  subTabWallets: string;
  searchTransactions: string;
  allTypes: string;
  allCategories: string;
  sourceManual: string;
  sourceVoice: string;
  sourceSms: string;
  sourceReceipt: string;
  addCategory: string;
  categoryName: string;
  monthlyLimit: string;
  spent: string;
  limit: string;
  walletName: string;
  institutionBank: string;
  currentBalance: string;
  goalsLiteracyTitle: string;
  goalsLiteracySubtitle: string;
  savingsGoals: string;
  newGoal: string;
  goalTitle: string;
  targetAmount: string;
  targetDate: string;
  contribute: string;
  contributeAmount: string;
  deductFromWallet: string;
  noGoalsYet: string;
  createFirstGoal: string;
  literacyLessons: string;
  lessonsCompleted: string;
  markCompleted: string;
  completed: string;
  quickCheck: string;
  correctAnswer: string;
  tryAgain: string;
  aiTutorTitle: string;
  aiTutorSubtitle: string;
  askTutorPlaceholder: string;
  send: string;
  clearChat: string;
  tutorWelcome: string;
  insightsToolsTitle: string;
  insightsToolsSubtitle: string;
  spendingByCategory: string;
  monthlyCashflow: string;
  surviveTheMonthTitle: string;
  surviveTheMonthSubtitle: string;
  dailySpendAdjust: string;
  plannedOneOff: string;
  extraIncome: string;
  cutDiscretionary: string;
  projectedEndBalance: string;
  projectedDailySafe: string;
  survivalStatusSafe: string;
  survivalStatusTight: string;
  survivalStatusDeficit: string;
  scamShieldTitle: string;
  scamShieldSubtitle: string;
  scamInputPlaceholder: string;
  analyzeRisk: string;
  analyzing: string;
  trySafeExample: string;
  tryScamExample: string;
  riskSafe: string;
  riskCaution: string;
  riskHigh: string;
  redFlagsFound: string;
  safeNextSteps: string;
  exportTitle: string;
  exportSubtitle: string;
  exportCsv: string;
  exportPdf: string;
  settingsTitle: string;
  settingsSubtitle: string;
  profileDetails: string;
  budgetPreferences: string;
  saveChanges: string;
  changesSaved: string;
  signOut: string;
  accountEmail: string;
  profilePhoto: string;
  uploadPhoto: string;
  removePhoto: string;
  photoHint: string;
  loadingWorkspace: string;
  errorTitle: string;
  retry: string;
  offlineBanner: string;
  syncingChanges: string;
  backOnlineSynced: string;
  offlineAiUnavailable: string;
  offlineSignInUnavailable: string;
  offlineManualHint: string;
  appLockTitle: string;
  appLockSubtitle: string;
  appLockStatusOn: string;
  appLockStatusOff: string;
  appLockLocalNote: string;
  appLockEnableBtn: string;
  appLockDisableBtn: string;
  appLockSetupTitle: string;
  appLockChangePin: string;
  appLockEnterPin: string;
  appLockConfirmPin: string;
  appLockSavePin: string;
  appLockEnableBioCheckbox: string;
  appLockBioUnavailable: string;
  appLockIframeNotice: string;
  appLockBiometricToggle: string;
  appLockBioActiveHint: string;
  appLockBioInactiveHint: string;
  appLockEnableBio: string;
  appLockDisableBio: string;
  appLockAutoLockLabel: string;
  appLockDelayImmediate: string;
  appLockDelay1m: string;
  appLockDelay5m: string;
  appLockLockNow: string;
  appLockPinInvalid: string;
  appLockPinMismatch: string;
  appLockPinSavedFallback: string;
  appLockEnabledSuccess: string;
  appLockDisabledSuccess: string;
  appLockPinUpdated: string;
  appLockBioEnabled: string;
  appLockBioDisabled: string;
  appLockLockedTitle: string;
  appLockLockedBiometricHint: string;
  appLockLockedPinHint: string;
  appLockUseBiometric: string;
  appLockVerifying: string;
  appLockWrongPin: string;
  appLockTooManyAttempts: string;
  appLockForgotSignOut: string;
}

const en: Translations = {
  appName: 'FinCraft',
  tagline: 'Calm clarity for everyday money & literacy',
  loginHeadline: 'Master your money in your own language.',
  loginSubtitle:
    'Track multi-currency wallets, log expenses by voice, SMS, or receipt, test monthly budgets, and stay protected from digital payment scams.',
  signInWithGoogle: 'Sign in with Google',
  createNewAccount: 'Create New Account',
  loginFeature1Title: 'Multilingual AI Capture',
  loginFeature1Desc: 'Log expenses naturally in English, ಕನ್ನಡ, or हिन्दी via voice, bank SMS, or receipt photos.',
  loginFeature2Title: 'Safe-to-Spend & Simulator',
  loginFeature2Desc: 'See your exact daily spending allowance and test what-if scenarios before money runs tight.',
  loginFeature3Title: 'Scam Shield & Tutor',
  loginFeature3Desc: 'Check suspicious UPI IDs, links, and SMS alerts, and learn finance with a personal AI tutor.',
  onboardingTitle: 'Set up your FinCraft account',
  onboardingSubtitle: 'Personalize your currency, monthly budget baseline, and preferred language.',
  fullName: 'Full Name',
  primaryCurrency: 'Primary Currency',
  monthlyIncome: 'Monthly Income',
  monthlyBudget: 'Monthly Spending Budget',
  preferredLanguage: 'App Language',
  createAccountAndContinue: 'Continue with Google & Create',
  saveProfileAndContinue: 'Save & Open Dashboard',
  cancel: 'Cancel',
  save: 'Save',
  saving: 'Saving...',
  delete: 'Delete',
  edit: 'Edit',
  close: 'Close',
  navDashboard: 'Dashboard',
  navLedger: 'Ledger',
  navGoals: 'Goals & Learn',
  navInsights: 'Insights',
  navSettings: 'Settings',
  quickLog: 'Quick Log',
  totalNetBalance: 'Total Net Balance',
  convertedTo: 'Consolidated in',
  thisMonthIncome: 'Month Income',
  thisMonthSpent: 'Month Spent',
  safeToSpendToday: 'Safe-to-Spend Today',
  daysLeftInMonth: 'days left this month',
  perDayRemaining: 'daily allowance',
  statusOnTrack: 'On Track',
  statusWatchPace: 'Watch Pace',
  statusOverBudget: 'Over Budget',
  monthlyBudgetPulse: 'Monthly Budget Pulse',
  ofMonthlyBudget: 'of monthly budget',
  remainingThisMonth: 'Remaining this month',
  overBudgetBy: 'Over budget by',
  alertApproachingLimit: 'Approaching monthly limit: you have used over 80% of your budget.',
  alertExceededLimit: 'Monthly budget exceeded: pause discretionary spending or adjust limits.',
  alertCategoryLimit: 'Category alert: nearing or exceeding budget in',
  multiCurrencyWallets: 'Multi-Currency Wallets',
  manageAccounts: 'Manage Accounts',
  addWallet: 'Add Wallet',
  recentActivity: 'Recent Activity',
  viewAllLedger: 'Open Ledger',
  noTransactionsYet: 'No transactions recorded yet.',
  logFirstTransaction: 'Log your first entry',
  quickLogToolsTitle: 'Quick Log Studio',
  tabManual: 'Manual Add',
  tabVoice: 'Voice / Text',
  tabSms: 'SMS Parser',
  tabReceipt: 'Receipt Scan',
  expense: 'Expense',
  income: 'Income',
  amount: 'Amount',
  currency: 'Currency',
  walletAccount: 'Wallet Account',
  category: 'Category',
  merchantPayee: 'Merchant / Payee',
  date: 'Date',
  noteOptional: 'Note (optional)',
  addTransaction: 'Save Transaction',
  voicePromptHint: 'Speak or type naturally in English, ಕನ್ನಡ, or हिन्दी (e.g., "Spent 320 on groceries at Metro").',
  startListening: 'Start Mic',
  stopListening: 'Stop Mic',
  listeningNow: 'Listening...',
  voiceNotSupported: 'Voice recognition is unavailable in this browser; type your entry below instead.',
  parseWithAi: 'Extract Entry',
  parsing: 'Analyzing...',
  trySamplePrompt: 'Try sample',
  smsPasteLabel: 'Paste Bank or UPI SMS Alert',
  smsPastePlaceholder: 'e.g. INR 450.00 debited from A/c XX4821 on 16-12-26 via UPI to Swiggy...',
  parseSms: 'Parse SMS Alert',
  trySampleSms: 'Load sample SMS',
  uploadReceiptLabel: 'Upload Receipt Photo',
  uploadReceiptHint: 'Supports JPG, PNG, or WebP receipts up to 5 MB.',
  scanReceipt: 'Scan Receipt',
  scanning: 'Scanning...',
  reviewParsedEntry: 'Review & Edit Extracted Details',
  confirmAndSave: 'Confirm & Save Entry',
  ledgerTitle: 'Budget & Ledger',
  ledgerSubtitle: 'Manage your spending categories, full transaction history, and currency accounts.',
  subTabTransactions: 'Transactions',
  subTabCategories: 'Budget Categories',
  subTabWallets: 'Currency Accounts',
  searchTransactions: 'Search merchant, note, or category...',
  allTypes: 'All Types',
  allCategories: 'All Categories',
  sourceManual: 'Manual',
  sourceVoice: 'Voice/AI',
  sourceSms: 'SMS',
  sourceReceipt: 'Receipt',
  addCategory: 'Add Category',
  categoryName: 'Category Name',
  monthlyLimit: 'Monthly Limit',
  spent: 'Spent',
  limit: 'Limit',
  walletName: 'Wallet Name',
  institutionBank: 'Bank / Institution',
  currentBalance: 'Current Balance',
  goalsLiteracyTitle: 'Goals & Financial Literacy',
  goalsLiteracySubtitle: 'Track savings milestones, complete bite-sized lessons, and ask your AI tutor.',
  savingsGoals: 'Savings Goals',
  newGoal: 'New Goal',
  goalTitle: 'Goal Name',
  targetAmount: 'Target Amount',
  targetDate: 'Target Date',
  contribute: 'Contribute',
  contributeAmount: 'Contribution Amount',
  deductFromWallet: 'Deduct from wallet',
  noGoalsYet: 'No savings goals yet.',
  createFirstGoal: 'Create your first goal',
  literacyLessons: 'Literacy Modules',
  lessonsCompleted: 'completed',
  markCompleted: 'Mark Complete',
  completed: 'Completed',
  quickCheck: 'Quick Check',
  correctAnswer: 'Correct! Well understood.',
  tryAgain: 'Not quite — review the takeaway and try another option.',
  aiTutorTitle: 'AI Financial Tutor',
  aiTutorSubtitle: 'Ask anything about budgeting, savings, UPI safety, or investing in your language.',
  askTutorPlaceholder: 'Ask your finance question...',
  send: 'Send',
  clearChat: 'Clear Chat',
  tutorWelcome: 'Hello! I am your FinCraft tutor. Ask me about budgeting, building an emergency fund, or how to stretch this month’s savings.',
  insightsToolsTitle: 'Insights & Protection Tools',
  insightsToolsSubtitle: 'Visual spending analytics, end-of-month simulation, scam shield, and exports.',
  spendingByCategory: 'Spending by Category',
  monthlyCashflow: 'Monthly Cashflow Trend',
  surviveTheMonthTitle: 'Survive the Month Simulator',
  surviveTheMonthSubtitle: 'Test adjustments before the end of the month to protect your balance.',
  dailySpendAdjust: 'Daily spend change',
  plannedOneOff: 'Upcoming one-off expense',
  extraIncome: 'Expected extra income',
  cutDiscretionary: 'Trim discretionary spend',
  projectedEndBalance: 'Projected Month-End Remaining',
  projectedDailySafe: 'Adjusted Safe Daily Spend',
  survivalStatusSafe: 'Month Sustainable',
  survivalStatusTight: 'Tight Margin',
  survivalStatusDeficit: 'Projected Shortfall',
  scamShieldTitle: 'Scam & Fraud Shield',
  scamShieldSubtitle: 'Paste any UPI ID, suspicious payment SMS, or link to verify safety.',
  scamInputPlaceholder: 'Paste UPI ID (e.g. cashback-claim@ybl), SMS message, or URL...',
  analyzeRisk: 'Check Safety',
  analyzing: 'Checking...',
  trySafeExample: 'Sample Safe SMS',
  tryScamExample: 'Sample Scam Alert',
  riskSafe: 'Low Risk / Likely Safe',
  riskCaution: 'Caution Advised',
  riskHigh: 'High Risk / Likely Scam',
  redFlagsFound: 'Observed Signals',
  safeNextSteps: 'Recommended Actions',
  exportTitle: 'Export Financial Records',
  exportSubtitle: 'Download your transaction ledger and monthly summary as CSV or PDF.',
  exportCsv: 'Download CSV',
  exportPdf: 'Download PDF Report',
  settingsTitle: 'Profile & Settings',
  settingsSubtitle: 'Update your account details, budget limits, primary currency, and language.',
  profileDetails: 'Account Profile',
  budgetPreferences: 'Currency & Budget Baseline',
  saveChanges: 'Save Settings',
  changesSaved: 'Settings updated successfully.',
  signOut: 'Sign Out',
  accountEmail: 'Google Account Email',
  profilePhoto: 'Profile Photo',
  uploadPhoto: 'Upload Photo',
  removePhoto: 'Remove',
  photoHint: 'JPG, PNG, or WebP · auto-cropped to square',
  loadingWorkspace: 'Loading your FinCraft workspace...',
  errorTitle: 'Something went wrong',
  retry: 'Try Again',
  offlineBanner: 'Offline mode — showing saved data. Changes save locally and sync when you reconnect.',
  syncingChanges: 'Syncing offline changes...',
  backOnlineSynced: 'Back online — your data is synced.',
  offlineAiUnavailable: 'This AI tool needs an internet connection. Everything else works offline.',
  offlineSignInUnavailable: 'Google Sign-In requires an internet connection the first time. Reconnect to sign in.',
  offlineManualHint: 'You are offline. Use Manual Add to log transactions now — they will sync automatically when you reconnect.',
  appLockTitle: 'Biometric & PIN App Lock',
  appLockSubtitle: 'Protect your balances and ledger on this device with Fingerprint, Face ID, or a backup PIN.',
  appLockStatusOn: 'Lock Enabled',
  appLockStatusOff: 'Off',
  appLockLocalNote: 'Stored safely on this device only (works offline). You will set a 4–6 digit backup PIN first.',
  appLockEnableBtn: 'Enable App Lock',
  appLockDisableBtn: 'Turn Off Lock',
  appLockSetupTitle: 'Create a Backup PIN (4–6 digits)',
  appLockChangePin: 'Change PIN',
  appLockEnterPin: 'New PIN (4–6 digits)',
  appLockConfirmPin: 'Confirm PIN',
  appLockSavePin: 'Save & Enable',
  appLockEnableBioCheckbox: 'Also enroll Fingerprint / Face ID / Windows Hello on this device',
  appLockBioUnavailable: 'No device biometric sensor was detected here, so FinCraft will use your encrypted PIN lock.',
  appLockIframeNotice: 'Inside an embedded preview frame, browsers may restrict biometric prompts. Your PIN works here, and Fingerprint / Face ID works directly in your browser or installed app.',
  appLockBiometricToggle: 'Device Biometrics',
  appLockBioActiveHint: 'Fingerprint / Face ID is active for quick unlock.',
  appLockBioInactiveHint: 'Unlocking currently uses your backup PIN.',
  appLockEnableBio: 'Enable Biometric',
  appLockDisableBio: 'Disable Biometric',
  appLockAutoLockLabel: 'Auto-lock when leaving app',
  appLockDelayImmediate: 'Immediately',
  appLockDelay1m: 'After 1 minute',
  appLockDelay5m: 'After 5 minutes',
  appLockLockNow: 'Lock Now',
  appLockPinInvalid: 'Please enter a numeric PIN between 4 and 6 digits.',
  appLockPinMismatch: 'PINs do not match. Please re-enter them.',
  appLockPinSavedFallback: 'PIN lock enabled. Biometric setup was skipped because it could not run here.',
  appLockEnabledSuccess: 'App lock enabled on this device.',
  appLockDisabledSuccess: 'App lock turned off.',
  appLockPinUpdated: 'Backup PIN updated successfully.',
  appLockBioEnabled: 'Device biometric unlock enabled.',
  appLockBioDisabled: 'Device biometric unlock disabled (PIN remains active).',
  appLockLockedTitle: 'FinCraft is Locked',
  appLockLockedBiometricHint: 'Unlock with your Fingerprint / Face ID or enter your PIN.',
  appLockLockedPinHint: 'Enter your PIN to access your workspace.',
  appLockUseBiometric: 'Unlock with Biometrics',
  appLockVerifying: 'Verifying...',
  appLockWrongPin: 'Incorrect PIN. Please try again.',
  appLockTooManyAttempts: 'Too many wrong attempts. Try again in {seconds}s.',
  appLockForgotSignOut: 'Forgot PIN? Sign out',
};

const kn: Translations = {
  appName: 'ಫಿನ್‌ಕ್ರಾಫ್ಟ್',
  tagline: 'ದೈನಂದಿನ ಹಣಕಾಸು ಮತ್ತು ಆರ್ಥಿಕ ಸಾಕ್ಷರತೆಗೆ ಸ್ಪಷ್ಟ ಮಾರ್ಗದರ್ಶಿ',
  loginHeadline: 'ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲೇ ಹಣಕಾಸು ನಿರ್ವಹಿಸಿ.',
  loginSubtitle:
    'ಬಹು-ಕರೆನ್ಸಿ ವ್ಯಾಲೆಟ್‌ಗಳನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ, ಧ್ವನಿ, SMS ಅಥವಾ ರಸೀದಿಯಿಂದ ಖರ್ಚು ದಾಖಲಿಸಿ, ಮಾಸಿಕ ಬಜೆಟ್ ಪರೀಕ್ಷಿಸಿ ಮತ್ತು ವಂಚನೆಗಳಿಂದ ಸುರಕ್ಷಿತವಾಗಿರಿ.',
  signInWithGoogle: 'Google ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡಿ',
  createNewAccount: 'ಹೊಸ ಖಾತೆ ರಚಿಸಿ',
  loginFeature1Title: 'ಬಹುಭಾಷಾ AI ದಾಖಲೆ',
  loginFeature1Desc: 'English, ಕನ್ನಡ ಅಥವಾ हिन्दी ಯಲ್ಲಿ ಧ್ವನಿ, ಬ್ಯಾಂಕ್ SMS ಅಥವಾ ರಸೀದಿ ಫೋಟೋ ಮೂಲಕ ಖರ್ಚು ದಾಖಲಿಸಿ.',
  loginFeature2Title: 'ದೈನಂದಿನ ಸುರಕ್ಷಿತ ಖರ್ಚು ಮಿತಿ',
  loginFeature2Desc: 'ಪ್ರತಿದಿನ ಎಷ್ಟು ಖರ್ಚು ಮಾಡಬಹುದು ಎಂಬುದನ್ನು ನೋಡಿ ಮತ್ತು ತಿಂಗಳ ಕೊನೆಯ ಪರಿಸ್ಥಿತಿಯನ್ನು ಮೊದಲೇ ಪರೀಕ್ಷಿಸಿ.',
  loginFeature3Title: 'ವಂಚನೆ ರಕ್ಷಣೆ ಮತ್ತು AI ಗುರು',
  loginFeature3Desc: 'ಸಂಶಯಾಸ್ಪದ UPI ಐಡಿ, ಲಿಂಕ್ ಮತ್ತು SMS ಪರಿಶೀಲಿಸಿ ಹಾಗೂ ನಿಮ್ಮ AI ಆರ್ಥಿಕ ಗುರುವಿನಿಂದ ಕಲಿಯಿರಿ.',
  onboardingTitle: 'ನಿಮ್ಮ ಫಿನ್‌ಕ್ರಾಫ್ಟ್ ಖಾತೆಯನ್ನು ಸಿದ್ಧಪಡಿಸಿ',
  onboardingSubtitle: 'ನಿಮ್ಮ ಕರೆನ್ಸಿ, ಮಾಸಿಕ ಆದಾಯ, ಬಜೆಟ್ ಮಿತಿ ಮತ್ತು ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
  fullName: 'ಪೂರ್ಣ ಹೆಸರು',
  primaryCurrency: 'ಮುಖ್ಯ ಕರೆನ್ಸಿ',
  monthlyIncome: 'ಮಾಸಿಕ ಆದಾಯ',
  monthlyBudget: 'ಮಾಸಿಕ ಖರ್ಚು ಬಜೆಟ್',
  preferredLanguage: 'ಆ್ಯಪ್ ಭಾಷೆ',
  createAccountAndContinue: 'Google ನೊಂದಿಗೆ ಮುಂದುವರಿಸಿ ಮತ್ತು ರಚಿಸಿ',
  saveProfileAndContinue: 'ಉಳಿಸಿ ಮತ್ತು ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ತೆರೆಯಿರಿ',
  cancel: 'ರದ್ದುಮಾಡಿ',
  save: 'ಉಳಿಸಿ',
  saving: 'ಉಳಿಸಲಾಗುತ್ತಿದೆ...',
  delete: 'ಅಳಿಸಿ',
  edit: 'ತಿದ್ದುಪಡಿ',
  close: 'ಮುಚ್ಚಿ',
  navDashboard: 'ಮುಖಪುಟ',
  navLedger: 'ಲೆಡ್ಜರ್',
  navGoals: 'ಗುರಿ ಮತ್ತು ಕಲಿಕೆ',
  navInsights: 'ವಿಶ್ಲೇಷಣೆ',
  navSettings: 'ಸಂಯೋಜನೆ',
  quickLog: 'ತ್ವರಿತ ದಾಖಲೆ',
  totalNetBalance: 'ಒಟ್ಟು ನಿವ್ವಳ ಬ್ಯಾಲೆನ್ಸ್',
  convertedTo: 'ಒಟ್ಟು ಮೊತ್ತ',
  thisMonthIncome: 'ಈ ತಿಂಗಳ ಆದಾಯ',
  thisMonthSpent: 'ಈ ತಿಂಗಳ ಖರ್ಚು',
  safeToSpendToday: 'ಇಂದು ಸುರಕ್ಷಿತ ಖರ್ಚು ಮಿತಿ',
  daysLeftInMonth: 'ತಿಂಗಳಲ್ಲಿ ಉಳಿದ ದಿನಗಳು',
  perDayRemaining: 'ದೈನಂದಿನ ಮಿತಿ',
  statusOnTrack: 'ಸರಿಯಾದ ಹಾದಿಯಲ್ಲಿ',
  statusWatchPace: 'ಖರ್ಚು ಗಮನಿಸಿ',
  statusOverBudget: 'ಬಜೆಟ್ ಮೀರಿದೆ',
  monthlyBudgetPulse: 'ಮಾಸಿಕ ಬಜೆಟ್ ಸ್ಥಿತಿ',
  ofMonthlyBudget: 'ಮಾಸಿಕ ಬಜೆಟ್‌ನ',
  remainingThisMonth: 'ಈ ತಿಂಗಳು ಉಳಿದಿರುವುದು',
  overBudgetBy: 'ಬಜೆಟ್‌ಗಿಂತ ಹೆಚ್ಚುವರಿ',
  alertApproachingLimit: 'ಎಚ್ಚರಿಕೆ: ನಿಮ್ಮ ಮಾಸಿಕ ಬಜೆಟ್‌ನ 80% ಕ್ಕಿಂತ ಹೆಚ್ಚು ಬಳಸಲಾಗಿದೆ.',
  alertExceededLimit: 'ಮಾಸಿಕ ಬಜೆಟ್ ಮೀರಿದೆ: ಅನಗತ್ಯ ಖರ್ಚುಗಳನ್ನು ತಡೆಯಿರಿ ಅಥವಾ ಮಿತಿ ನವೀಕರಿಸಿ.',
  alertCategoryLimit: 'ವಿಭಾಗದ ಎಚ್ಚರಿಕೆ: ಬಜೆಟ್ ಮಿತಿಗೆ ಹತ್ತಿರವಾಗಿದೆ —',
  multiCurrencyWallets: 'ಬಹು-ಕರೆನ್ಸಿ ವ್ಯಾಲೆಟ್‌ಗಳು',
  manageAccounts: 'ಖಾತೆ ನಿರ್ವಹಿಸಿ',
  addWallet: 'ವ್ಯಾಲೆಟ್ ಸೇರಿಸಿ',
  recentActivity: 'ಇತ್ತೀಚಿನ ವಹಿವಾಟುಗಳು',
  viewAllLedger: 'ಎಲ್ಲಾ ಲೆಡ್ಜರ್ ನೋಡಿ',
  noTransactionsYet: 'ಇನ್ನೂ ಯಾವುದೇ ವಹಿವಾಟು ದಾಖಲಾಗಿಲ್ಲ.',
  logFirstTransaction: 'ಮೊದಲ ವಹಿವಾಟು ದಾಖಲಿಸಿ',
  quickLogToolsTitle: 'ತ್ವರಿತ ದಾಖಲೆ ಸ್ಟುಡಿಯೋ',
  tabManual: 'ಕೈಯಾರೆ ಸೇರಿಸಿ',
  tabVoice: 'ಧ್ವನಿ / ಪಠ್ಯ',
  tabSms: 'SMS ವಿಶ್ಲೇಷಕ',
  tabReceipt: 'ರಸೀದಿ ಸ್ಕ್ಯಾನ್',
  expense: 'ಖರ್ಚು',
  income: 'ಆದಾಯ',
  amount: 'ಮೊತ್ತ',
  currency: 'ಕರೆನ್ಸಿ',
  walletAccount: 'ವ್ಯಾಲೆಟ್ ಖಾತೆ',
  category: 'ವಿಭಾಗ',
  merchantPayee: 'ವ್ಯಾಪಾರಿ / ಸ್ವೀಕರಿಸುವವರು',
  date: 'ದಿನಾಂಕ',
  noteOptional: 'ಟಿಪ್ಪಣಿ (ಐಚ್ಛಿಕ)',
  addTransaction: 'ವಹಿವಾಟು ಉಳಿಸಿ',
  voicePromptHint: 'English, ಕನ್ನಡ ಅಥವಾ हिन्दी ಯಲ್ಲಿ ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ (ಉದಾ: "ಮೆಟ್ರೋದಲ್ಲಿ 320 ದಿನಸಿ ಖರ್ಚು").',
  startListening: 'ಮೈಕ್ ಪ್ರಾರಂಭಿಸಿ',
  stopListening: 'ಮೈಕ್ ನಿಲ್ಲಿಸಿ',
  listeningNow: 'ಆಲಿಸುತ್ತಿದೆ...',
  voiceNotSupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿಲ್ಲ; ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ.',
  parseWithAi: 'ವಿವರ ಪಡೆಯಿರಿ',
  parsing: 'ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...',
  trySamplePrompt: 'ಮಾದರಿ ಪ್ರಯತ್ನಿಸಿ',
  smsPasteLabel: 'ಬ್ಯಾಂಕ್ ಅಥವಾ UPI SMS ಸಂದೇಶವನ್ನು ಅಂಟಿಸಿ',
  smsPastePlaceholder: 'ಉದಾ: INR 450.00 debited from A/c XX4821 via UPI to Swiggy...',
  parseSms: 'SMS ವಿಶ್ಲೇಷಿಸಿ',
  trySampleSms: 'ಮಾದರಿ SMS ಹಾಕಿ',
  uploadReceiptLabel: 'ರಸೀದಿ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
  uploadReceiptHint: '5 MB ವರೆಗಿನ JPG, PNG ಅಥವಾ WebP ರಸೀದಿ ಚಿತ್ರಗಳು.',
  scanReceipt: 'ರಸೀದಿ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',
  scanning: 'ಸ್ಕ್ಯಾನ್ ಆಗುತ್ತಿದೆ...',
  reviewParsedEntry: 'ಪಡೆದ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ',
  confirmAndSave: 'ದೃಢೀಕರಿಸಿ ಮತ್ತು ಉಳಿಸಿ',
  ledgerTitle: 'ಬಜೆಟ್ ಮತ್ತು ಲೆಡ್ಜರ್',
  ledgerSubtitle: 'ಖರ್ಚು ವಿಭಾಗಗಳು, ಪೂರ್ಣ ವಹಿವಾಟು ಇತಿಹಾಸ ಮತ್ತು ಕರೆನ್ಸಿ ಖಾತೆಗಳನ್ನು ನಿರ್ವಹಿಸಿ.',
  subTabTransactions: 'ವಹಿವಾಟುಗಳು',
  subTabCategories: 'ಬಜೆಟ್ ವಿಭಾಗಗಳು',
  subTabWallets: 'ಕರೆನ್ಸಿ ಖಾತೆಗಳು',
  searchTransactions: 'ವ್ಯಾಪಾರಿ, ಟಿಪ್ಪಣಿ ಅಥವಾ ವಿಭಾಗ ಹುಡುಕಿ...',
  allTypes: 'ಎಲ್ಲಾ ವಿಧಗಳು',
  allCategories: 'ಎಲ್ಲಾ ವಿಭಾಗಗಳು',
  sourceManual: 'ಕೈಯಾರೆ',
  sourceVoice: 'ಧ್ವನಿ/AI',
  sourceSms: 'SMS',
  sourceReceipt: 'ರಸೀದಿ',
  addCategory: 'ವಿಭಾಗ ಸೇರಿಸಿ',
  categoryName: 'ವಿಭಾಗದ ಹೆಸರು',
  monthlyLimit: 'ಮಾಸಿಕ ಮಿತಿ',
  spent: 'ಖರ್ಚು',
  limit: 'ಮಿತಿ',
  walletName: 'ವ್ಯಾಲೆಟ್ ಹೆಸರು',
  institutionBank: 'ಬ್ಯಾಂಕ್ / ಸಂಸ್ಥೆ',
  currentBalance: 'ಪ್ರಸ್ತುತ ಬ್ಯಾಲೆನ್ಸ್',
  goalsLiteracyTitle: 'ಗುರಿಗಳು ಮತ್ತು ಆರ್ಥಿಕ ಸಾಕ್ಷರತೆ',
  goalsLiteracySubtitle: 'ಉಳಿತಾಯ ಗುರಿಗಳನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ, ಪಾಠಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ ಮತ್ತು AI ಗುರುವನ್ನು ಕೇಳಿ.',
  savingsGoals: 'ಉಳಿತಾಯ ಗುರಿಗಳು',
  newGoal: 'ಹೊಸ ಗುರಿ',
  goalTitle: 'ಗುರಿಯ ಹೆಸರು',
  targetAmount: 'ಗುರಿ ಮೊತ್ತ',
  targetDate: 'ಗುರಿ ದಿನಾಂಕ',
  contribute: 'ಹಣ ಸೇರಿಸಿ',
  contributeAmount: 'ಸೇರಿಸುವ ಮೊತ್ತ',
  deductFromWallet: 'ವ್ಯಾಲೆಟ್‌ನಿಂದ ಕಳೆಯಿರಿ',
  noGoalsYet: 'ಇನ್ನೂ ಯಾವುದೇ ಉಳಿತಾಯ ಗುರಿಗಳಿಲ್ಲ.',
  createFirstGoal: 'ಮೊದಲ ಗುರಿ ರಚಿಸಿ',
  literacyLessons: 'ಆರ್ಥಿಕ ಸಾಕ್ಷರತಾ ಪಾಠಗಳು',
  lessonsCompleted: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
  markCompleted: 'ಪೂರ್ಣಗೊಂಡಿದೆ ಎಂದು ಗುರುತಿಸಿ',
  completed: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
  quickCheck: 'ತ್ವರಿತ ಪರೀಕ್ಷೆ',
  correctAnswer: 'ಸರಿಯಾದ ಉತ್ತರ! ಅದ್ಭುತ.',
  tryAgain: 'ಸರಿ ಇಲ್ಲ — ಮುಖ್ಯಾಂಶಗಳನ್ನು ಓದಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  aiTutorTitle: 'AI ಆರ್ಥಿಕ ಗುರು',
  aiTutorSubtitle: 'ಬಜೆಟ್, ಉಳಿತಾಯ, UPI ಸುರಕ್ಷತೆ ಅಥವಾ ಹೂಡಿಕೆ ಬಗ್ಗೆ ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಕೇಳಿ.',
  askTutorPlaceholder: 'ನಿಮ್ಮ ಹಣಕಾಸು ಪ್ರಶ್ನೆ ಕೇಳಿ...',
  send: 'ಕಳುಹಿಸಿ',
  clearChat: 'ಚಾಟ್ ಅಳಿಸಿ',
  tutorWelcome: 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಫಿನ್‌ಕ್ರಾಫ್ಟ್ ಗುರು. ಬಜೆಟ್, ತುರ್ತು ನಿಧಿ ಅಥವಾ ಈ ತಿಂಗಳ ಉಳಿತಾಯ ಹೆಚ್ಚಿಸುವ ಬಗ್ಗೆ ಕೇಳಿ.',
  insightsToolsTitle: 'ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ಸುರಕ್ಷತಾ ಸಾಧನಗಳು',
  insightsToolsSubtitle: 'ಖರ್ಚು ಚಾರ್ಟ್‌ಗಳು, ತಿಂಗಳ ಕೊನೆಯ ಸಿಮ್ಯುಲೇಟರ್, ವಂಚನೆ ರಕ್ಷಣೆ ಮತ್ತು ರಫ್ತು.',
  spendingByCategory: 'ವಿಭಾಗವಾರು ಖರ್ಚು',
  monthlyCashflow: 'ಮಾಸಿಕ ಆದಾಯ ಮತ್ತು ಖರ್ಚು',
  surviveTheMonthTitle: 'ತಿಂಗಳನ್ನು ನಿಭಾಯಿಸಿ ಸಿಮ್ಯುಲೇಟರ್',
  surviveTheMonthSubtitle: 'ತಿಂಗಳ ಅಂತ್ಯದ ಮೊದಲು ಖರ್ಚು ಬದಲಾವಣೆಗಳ ಪರಿಣಾಮವನ್ನು ಪರೀಕ್ಷಿಸಿ.',
  dailySpendAdjust: 'ದೈನಂದಿನ ಖರ್ಚು ಬದಲಾವಣೆ',
  plannedOneOff: 'ಮುಂಬರುವ ವಿಶೇಷ ಖರ್ಚು',
  extraIncome: 'ನಿರೀಕ್ಷಿತ ಹೆಚ್ಚುವರಿ ಆದಾಯ',
  cutDiscretionary: 'ಐಚ್ಛಿಕ ಖರ್ಚು ಕಡಿತ',
  projectedEndBalance: 'ತಿಂಗಳ ಕೊನೆಗೆ ಉಳಿಯುವ ಮೊತ್ತ',
  projectedDailySafe: 'ಪರಿಷ್ಕೃತ ದೈನಂದಿನ ಸುರಕ್ಷಿತ ಖರ್ಚು',
  survivalStatusSafe: 'ತಿಂಗಳು ಸುರಕ್ಷಿತವಾಗಿದೆ',
  survivalStatusTight: 'ಬಿಗಿಯಾದ ಸ್ಥಿತಿ',
  survivalStatusDeficit: 'ಕೊರತೆಯ ಸಾಧ್ಯತೆ',
  scamShieldTitle: 'ವಂಚನೆ ಮತ್ತು ಸ್ಕ್ಯಾಮ್ ರಕ್ಷಣೆ',
  scamShieldSubtitle: 'ಸುರಕ್ಷತೆಯನ್ನು ಪರೀಕ್ಷಿಸಲು ಯಾವುದೇ UPI ಐಡಿ, SMS ಅಥವಾ ಲಿಂಕ್ ಅಂಟಿಸಿ.',
  scamInputPlaceholder: 'UPI ಐಡಿ (ಉದಾ: cashback@ybl), SMS ಅಥವಾ ಲಿಂಕ್ ಅಂಟಿಸಿ...',
  analyzeRisk: 'ಸುರಕ್ಷತೆ ಪರೀಕ್ಷಿಸಿ',
  analyzing: 'ಪರಿಶೀಲಿಸುತ್ತಿದೆ...',
  trySafeExample: 'ಸುರಕ್ಷಿತ SMS ಉದಾಹರಣೆ',
  tryScamExample: 'ವಂಚನೆ ಎಚ್ಚರಿಕೆ ಉದಾಹರಣೆ',
  riskSafe: 'ಕಡಿಮೆ ಅಪಾಯ / ಸುರಕ್ಷಿತ',
  riskCaution: 'ಎಚ್ಚರಿಕೆ ಅಗತ್ಯ',
  riskHigh: 'ಹೆಚ್ಚು ಅಪಾಯ / ವಂಚನೆಯ ಸಾಧ್ಯತೆ',
  redFlagsFound: 'ಕಂಡುಬಂದ ಚಿಹ್ನೆಗಳು',
  safeNextSteps: 'ಸುರಕ್ಷಿತ ಮುಂದಿನ ಕ್ರಮಗಳು',
  exportTitle: 'ಹಣಕಾಸು ದಾಖಲೆ ರಫ್ತು',
  exportSubtitle: 'ನಿಮ್ಮ ವಹಿವಾಟು ಪಟ್ಟಿ ಮತ್ತು ಮಾಸಿಕ ವರದಿಯನ್ನು CSV ಅಥವಾ PDF ಆಗಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.',
  exportCsv: 'CSV ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
  exportPdf: 'PDF ವರದಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
  settingsTitle: 'ಪ್ರೊಫೈಲ್ ಮತ್ತು ಸಂಯೋಜನೆ',
  settingsSubtitle: 'ನಿಮ್ಮ ಖಾತೆ ವಿವರಗಳು, ಬಜೆಟ್ ಮಿತಿ, ಕರೆನ್ಸಿ ಮತ್ತು ಭಾಷೆಯನ್ನು ನವೀಕರಿಸಿ.',
  profileDetails: 'ಖಾತೆ ವಿವರಗಳು',
  budgetPreferences: 'ಕರೆನ್ಸಿ ಮತ್ತು ಬಜೆಟ್ ಮಿತಿ',
  saveChanges: 'ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಿ',
  changesSaved: 'ಸಂಯೋಜನೆಗಳು ಯಶಸ್ವಿಯಾಗಿ ಉಳಿಸಲ್ಪಟ್ಟಿವೆ.',
  signOut: 'ಸೈನ್ ಔಟ್',
  accountEmail: 'Google ಖಾತೆ ಇಮೇಲ್',
  profilePhoto: 'ಪ್ರೊಫೈಲ್ ಫೋಟೋ',
  uploadPhoto: 'ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
  removePhoto: 'ತೆಗೆದುಹಾಕಿ',
  photoHint: 'JPG, PNG ಅಥವಾ WebP · ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಚೌಕಕ್ಕೆ ಹೊಂದಿಕೊಳ್ಳುತ್ತದೆ',
  loadingWorkspace: 'ನಿಮ್ಮ ಫಿನ್‌ಕ್ರಾಫ್ಟ್ ಕಾರ್ಯಕ್ಷೇತ್ರ ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
  errorTitle: 'ದೋಷ ಸಂಭವಿಸಿದೆ',
  retry: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
  offlineBanner: 'ಆಫ್‌ಲೈನ್ ಮೋಡ್ — ಉಳಿಸಿದ ಡೇಟಾ ತೋರಿಸಲಾಗುತ್ತಿದೆ. ಬದಲಾವಣೆಗಳು ಸ್ಥಳೀಯವಾಗಿ ಉಳಿದು ಇಂಟರ್ನೆಟ್ ಬಂದಾಗ ಸಿಂಕ್ ಆಗುತ್ತವೆ.',
  syncingChanges: 'ಆಫ್‌ಲೈನ್ ಬದಲಾವಣೆಗಳನ್ನು ಸಿಂಕ್ ಮಾಡಲಾಗುತ್ತಿದೆ...',
  backOnlineSynced: 'ಮತ್ತೆ ಆನ್‌ಲೈನ್ — ನಿಮ್ಮ ಡೇಟಾ ಸಿಂಕ್ ಆಗಿದೆ.',
  offlineAiUnavailable: 'ಈ AI ಸೌಲಭ್ಯಕ್ಕೆ ಇಂಟರ್ನೆಟ್ ಅಗತ್ಯವಿದೆ. ಉಳಿದ ಎಲ್ಲಾ ಸೌಲಭ್ಯಗಳು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತವೆ.',
  offlineSignInUnavailable: 'ಮೊದಲ ಬಾರಿಗೆ Google ಸೈನ್ ಇನ್ ಮಾಡಲು ಇಂಟರ್ನೆಟ್ ಅಗತ್ಯವಿದೆ.',
  offlineManualHint: 'ನೀವು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದೀರಿ. ಈಗ ವಹಿವಾಟು ದಾಖಲಿಸಲು ಕೈಯಾರೆ ಸೇರಿಸಿ ಬಳಸಿ — ಇಂಟರ್ನೆಟ್ ಬಂದಾಗ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಸಿಂಕ್ ಆಗುತ್ತದೆ.',
  appLockTitle: 'ಬಯೋಮೆಟ್ರಿಕ್ ಮತ್ತು PIN ಆ್ಯಪ್ ಲಾಕ್',
  appLockSubtitle: 'ಈ ಸಾಧನದಲ್ಲಿ ಫಿಂಗರ್‌ಪ್ರಿಂಟ್, ಫೇಸ್ ಐಡಿ ಅಥವಾ ಬ್ಯಾಕಪ್ PIN ಮೂಲಕ ನಿಮ್ಮ ಹಣಕಾಸು ವಿವರಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿರಿಸಿ.',
  appLockStatusOn: 'ಲಾಕ್ ಸಕ್ರಿಯವಾಗಿದೆ',
  appLockStatusOff: 'ಆಫ್',
  appLockLocalNote: 'ಈ ಸಾಧನದಲ್ಲಿ ಮಾತ್ರ ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸಲಾಗುತ್ತದೆ (ಆಫ್‌ಲೈನ್‌ನಲ್ಲೂ ಕೆಲಸ ಮಾಡುತ್ತದೆ). ಮೊದಲು 4–6 ಅಂಕಿಗಳ PIN ಹೊಂದಿಸಿ.',
  appLockEnableBtn: 'ಆ್ಯಪ್ ಲಾಕ್ ಸಕ್ರಿಯಗೊಳಿಸಿ',
  appLockDisableBtn: 'ಲಾಕ್ ಆಫ್ ಮಾಡಿ',
  appLockSetupTitle: 'ಬ್ಯಾಕಪ್ PIN ರಚಿಸಿ (4–6 ಅಂಕಿಗಳು)',
  appLockChangePin: 'PIN ಬದಲಾಯಿಸಿ',
  appLockEnterPin: 'ಹೊಸ PIN (4–6 ಅಂಕಿಗಳು)',
  appLockConfirmPin: 'PIN ದೃಢೀಕರಿಸಿ',
  appLockSavePin: 'ಉಳಿಸಿ ಮತ್ತು ಸಕ್ರಿಯಗೊಳಿಸಿ',
  appLockEnableBioCheckbox: 'ಈ ಸಾಧನದಲ್ಲಿ ಫಿಂಗರ್‌ಪ್ರಿಂಟ್ / ಫೇಸ್ ಐಡಿ / Windows Hello ಸಹ ಸೇರಿಸಿ',
  appLockBioUnavailable: 'ಈ ಸಾಧನದಲ್ಲಿ ಬಯೋಮೆಟ್ರಿಕ್ ಸೆನ್ಸಾರ್ ಪತ್ತೆಯಾಗಿಲ್ಲ; ನಿಮ್ಮ ಸುರಕ್ಷಿತ PIN ಲಾಕ್ ಬಳಸಲಾಗುತ್ತದೆ.',
  appLockIframeNotice: 'ಎಂಬೆಡೆಡ್ ಪ್ರಿವ್ಯೂ ಫ್ರೇಮ್‌ನಲ್ಲಿ ಬ್ರೌಸರ್‌ಗಳು ಬಯೋಮೆಟ್ರಿಕ್ ಪಾಪ್‌ಅಪ್ ನಿರ್ಬಂಧಿಸಬಹುದು. ಇಲ್ಲಿ PIN ಕೆಲಸ ಮಾಡುತ್ತದೆ, ಮತ್ತು ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿದ ಆ್ಯಪ್ ಅಥವಾ ನೇರ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಫಿಂಗರ್‌ಪ್ರಿಂಟ್ / ಫೇಸ್ ಐಡಿ ಕೆಲಸ ಮಾಡುತ್ತದೆ.',
  appLockBiometricToggle: 'ಸಾಧನದ ಬಯೋಮೆಟ್ರಿಕ್ಸ್',
  appLockBioActiveHint: 'ತ್ವರಿತ ಅನ್‌ಲಾಕ್‌ಗಾಗಿ ಫಿಂಗರ್‌ಪ್ರಿಂಟ್ / ಫೇಸ್ ಐಡಿ ಸಕ್ರಿಯವಾಗಿದೆ.',
  appLockBioInactiveHint: 'ಪ್ರಸ್ತುತ ನಿಮ್ಮ ಬ್ಯಾಕಪ್ PIN ಬಳಸಿ ಅನ್‌ಲಾಕ್ ಮಾಡಲಾಗುತ್ತದೆ.',
  appLockEnableBio: 'ಬಯೋಮೆಟ್ರಿಕ್ ಸಕ್ರಿಯಗೊಳಿಸಿ',
  appLockDisableBio: 'ಬಯೋಮೆಟ್ರಿಕ್ ಆಫ್ ಮಾಡಿ',
  appLockAutoLockLabel: 'ಆ್ಯಪ್ ಬಿಟ್ಟಾಗ ಸ್ವಯಂ ಲಾಕ್',
  appLockDelayImmediate: 'ತಕ್ಷಣ',
  appLockDelay1m: '1 ನಿಮಿಷದ ನಂತರ',
  appLockDelay5m: '5 ನಿಮಿಷಗಳ ನಂತರ',
  appLockLockNow: 'ಈಗಲೇ ಲಾಕ್ ಮಾಡಿ',
  appLockPinInvalid: 'ದಯವಿಟ್ಟು 4 ರಿಂದ 6 ಅಂಕಿಗಳ ಸಂಖ್ಯಾತ್ಮಕ PIN ನಮೂದಿಸಿ.',
  appLockPinMismatch: 'PIN ಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ. ಮತ್ತೆ ನಮೂದಿಸಿ.',
  appLockPinSavedFallback: 'PIN ಲಾಕ್ ಸಕ್ರಿಯವಾಗಿದೆ. ಇಲ್ಲಿ ಬಯೋಮೆಟ್ರಿಕ್ ಸೆಟಪ್ ಸಾಧ್ಯವಾಗದ ಕಾರಣ ಬಿಟ್ಟುಬಿಡಲಾಗಿದೆ.',
  appLockEnabledSuccess: 'ಈ ಸಾಧನದಲ್ಲಿ ಆ್ಯಪ್ ಲಾಕ್ ಸಕ್ರಿಯಗೊಳಿಸಲಾಗಿದೆ.',
  appLockDisabledSuccess: 'ಆ್ಯಪ್ ಲಾಕ್ ಆಫ್ ಮಾಡಲಾಗಿದೆ.',
  appLockPinUpdated: 'ಬ್ಯಾಕಪ್ PIN ಯಶಸ್ವಿಯಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ.',
  appLockBioEnabled: 'ಸಾಧನದ ಬಯೋಮೆಟ್ರಿಕ್ ಅನ್‌ಲಾಕ್ ಸಕ್ರಿಯಗೊಂಡಿದೆ.',
  appLockBioDisabled: 'ಬಯೋಮೆಟ್ರಿಕ್ ಅನ್‌ಲಾಕ್ ಆಫ್ ಮಾಡಲಾಗಿದೆ (PIN ಸಕ್ರಿಯವಾಗಿದೆ).',
  appLockLockedTitle: 'ಫಿನ್‌ಕ್ರಾಫ್ಟ್ ಲಾಕ್ ಆಗಿದೆ',
  appLockLockedBiometricHint: 'ನಿಮ್ಮ ಫಿಂಗರ್‌ಪ್ರಿಂಟ್ / ಫೇಸ್ ಐಡಿ ಅಥವಾ PIN ನಮೂದಿಸಿ ಅನ್‌ಲಾಕ್ ಮಾಡಿ.',
  appLockLockedPinHint: 'ನಿಮ್ಮ ಕಾರ್ಯಕ್ಷೇತ್ರ ತೆರೆಯಲು PIN ನಮೂದಿಸಿ.',
  appLockUseBiometric: 'ಬಯೋಮೆಟ್ರಿಕ್ ಮೂಲಕ ಅನ್‌ಲಾಕ್',
  appLockVerifying: 'ಪರಿಶೀಲಿಸುತ್ತಿದೆ...',
  appLockWrongPin: 'ತಪ್ಪು PIN. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  appLockTooManyAttempts: 'ಹಲವು ತಪ್ಪು ಪ್ರಯತ್ನಗಳು. {seconds} ಸೆಕೆಂಡುಗಳಲ್ಲಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  appLockForgotSignOut: 'PIN ಮರೆತಿರಾ? ಸೈನ್ ಔಟ್ ಮಾಡಿ',
};

const hi: Translations = {
  appName: 'फिनक्राफ्ट',
  tagline: 'रोज़मर्रा के वित्त और आर्थिक साक्षरता के लिए स्पष्ट साथी',
  loginHeadline: 'अपनी भाषा में अपने पैसों पर पूरा नियंत्रण पाएं।',
  loginSubtitle:
    'मल्टी-करेंसी वॉलेट ट्रैक करें, आवाज़, SMS या रसीद से खर्च दर्ज करें, मासिक बजट जांचें और डिजिटल पेमेंट धोखाधड़ी से सुरक्षित रहें।',
  signInWithGoogle: 'Google से साइन इन करें',
  createNewAccount: 'नया खाता बनाएं',
  loginFeature1Title: 'बहुभाषी AI एंट्री',
  loginFeature1Desc: 'English, ಕನ್ನಡ या हिन्दी में आवाज़, बैंक SMS या रसीद फोटो से तुरंत खर्च जोड़ें।',
  loginFeature2Title: 'दैनिक सुरक्षित खर्च सीमा',
  loginFeature2Desc: 'हर दिन सुरक्षित खर्च सीमा देखें और महीने के अंत की स्थिति का पहले से अनुमान लगाएं।',
  loginFeature3Title: 'स्कैम शील्ड और AI गुरु',
  loginFeature3Desc: 'संदिग्ध UPI आईडी, लिंक और SMS जांचें और अपने AI वित्त गुरु से सीखें।',
  onboardingTitle: 'अपना फिनक्राफ्ट खाता सेट करें',
  onboardingSubtitle: 'अपनी मुख्य मुद्रा, मासिक आय, बजट सीमा और भाषा चुनें।',
  fullName: 'पूरा नाम',
  primaryCurrency: 'मुख्य मुद्रा',
  monthlyIncome: 'मासिक आय',
  monthlyBudget: 'मासिक खर्च बजट',
  preferredLanguage: 'ऐप की भाषा',
  createAccountAndContinue: 'Google के साथ आगे बढ़ें और बनाएं',
  saveProfileAndContinue: 'सहेजें और डैशबोर्ड खोलें',
  cancel: 'रद्द करें',
  save: 'सहेजें',
  saving: 'सहेजा जा रहा है...',
  delete: 'हटाएं',
  edit: 'संपादित करें',
  close: 'बंद करें',
  navDashboard: 'डैशबोर्ड',
  navLedger: 'खाता बही',
  navGoals: 'लक्ष्य और सीखें',
  navInsights: 'विश्लेषण',
  navSettings: 'सेटिंग्स',
  quickLog: 'त्वरित एंट्री',
  totalNetBalance: 'कुल शुद्ध शेष',
  convertedTo: 'मुख्य मुद्रा में',
  thisMonthIncome: 'इस माह की आय',
  thisMonthSpent: 'इस माह का खर्च',
  safeToSpendToday: 'आज सुरक्षित खर्च सीमा',
  daysLeftInMonth: 'इस माह में शेष दिन',
  perDayRemaining: 'दैनिक सीमा',
  statusOnTrack: 'सही गति पर',
  statusWatchPace: 'खर्च पर ध्यान दें',
  statusOverBudget: 'बजट से अधिक',
  monthlyBudgetPulse: 'मासिक बजट स्थिति',
  ofMonthlyBudget: 'मासिक बजट का',
  remainingThisMonth: 'इस माह शेष राशि',
  overBudgetBy: 'बजट से अधिक खर्च',
  alertApproachingLimit: 'चेतावनी: आपने अपने मासिक बजट का 80% से अधिक उपयोग कर लिया है।',
  alertExceededLimit: 'मासिक बजट पार हो गया: गैर-जरूरी खर्च रोकें या सीमा समायोजित करें।',
  alertCategoryLimit: 'श्रेणी चेतावनी: बजट सीमा के करीब —',
  multiCurrencyWallets: 'मल्टी-करेंसी वॉलेट',
  manageAccounts: 'खाते प्रबंधित करें',
  addWallet: 'वॉलेट जोड़ें',
  recentActivity: 'हाल की गतिविधियां',
  viewAllLedger: 'पूरा लेजर देखें',
  noTransactionsYet: 'अभी तक कोई लेनदेन दर्ज नहीं हुआ है।',
  logFirstTransaction: 'पहली एंट्री जोड़ें',
  quickLogToolsTitle: 'त्वरित एंट्री स्टूडियो',
  tabManual: 'मैनुअल जोड़ें',
  tabVoice: 'आवाज़ / टेक्स्ट',
  tabSms: 'SMS पार्सर',
  tabReceipt: 'रसीद स्कैन',
  expense: 'खर्च',
  income: 'आय',
  amount: 'राशि',
  currency: 'मुद्रा',
  walletAccount: 'वॉलेट खाता',
  category: 'श्रेणी',
  merchantPayee: 'व्यापारी / प्राप्तकर्ता',
  date: 'तारीख',
  noteOptional: 'नोट (वैकल्पिक)',
  addTransaction: 'लेनदेन सहेजें',
  voicePromptHint: 'English, ಕನ್ನಡ या हिन्दी में बोलें या लिखें (जैसे: "मेट्रो में किराने पर 320 खर्च किए")।',
  startListening: 'माइक शुरू करें',
  stopListening: 'माइक रोकें',
  listeningNow: 'सुन रहा है...',
  voiceNotSupported: 'इस ब्राउज़र में वॉइस पहचान उपलब्ध नहीं है; कृपया नीचे टाइप करें।',
  parseWithAi: 'विवरण निकालें',
  parsing: 'विश्लेषण हो रहा है...',
  trySamplePrompt: 'नमूना आज़माएं',
  smsPasteLabel: 'बैंक या UPI SMS अलर्ट पेस्ट करें',
  smsPastePlaceholder: 'उदा: INR 450.00 debited from A/c XX4821 via UPI to Swiggy...',
  parseSms: 'SMS पार्स करें',
  trySampleSms: 'नमूना SMS डालें',
  uploadReceiptLabel: 'रसीद फोटो अपलोड करें',
  uploadReceiptHint: '5 MB तक JPG, PNG या WebP रसीद समर्थित है।',
  scanReceipt: 'रसीद स्कैन करें',
  scanning: 'स्कैन हो रहा है...',
  reviewParsedEntry: 'निकाले गए विवरण की समीक्षा करें',
  confirmAndSave: 'पुष्टि करें और सहेजें',
  ledgerTitle: 'बजट और खाता बही',
  ledgerSubtitle: 'अपनी श्रेणियां, पूरा लेनदेन इतिहास और करेंसी खाते प्रबंधित करें।',
  subTabTransactions: 'लेनदेन',
  subTabCategories: 'बजट श्रेणियां',
  subTabWallets: 'करेंसी खाते',
  searchTransactions: 'व्यापारी, नोट या श्रेणी खोजें...',
  allTypes: 'सभी प्रकार',
  allCategories: 'सभी श्रेणियां',
  sourceManual: 'मैनुअल',
  sourceVoice: 'आवाज़/AI',
  sourceSms: 'SMS',
  sourceReceipt: 'रसीद',
  addCategory: 'श्रेणी जोड़ें',
  categoryName: 'श्रेणी का नाम',
  monthlyLimit: 'मासिक सीमा',
  spent: 'खर्च',
  limit: 'सीमा',
  walletName: 'वॉलेट का नाम',
  institutionBank: 'बैंक / संस्थान',
  currentBalance: 'वर्तमान शेष',
  goalsLiteracyTitle: 'लक्ष्य और वित्तीय साक्षरता',
  goalsLiteracySubtitle: 'बचत लक्ष्य ट्रैक करें, सरल पाठ पूरे करें और AI ट्यूटर से सवाल पूछें।',
  savingsGoals: 'बचत लक्ष्य',
  newGoal: 'नया लक्ष्य',
  goalTitle: 'लक्ष्य का नाम',
  targetAmount: 'लक्ष्य राशि',
  targetDate: 'लक्ष्य तारीख',
  contribute: 'योगदान करें',
  contributeAmount: 'जमा राशि',
  deductFromWallet: 'वॉलेट से घटाएं',
  noGoalsYet: 'अभी कोई बचत लक्ष्य नहीं है।',
  createFirstGoal: 'पहला लक्ष्य बनाएं',
  literacyLessons: 'वित्तीय साक्षरता पाठ',
  lessonsCompleted: 'पूर्ण',
  markCompleted: 'पूर्ण चिह्नित करें',
  completed: 'पूर्ण',
  quickCheck: 'त्वरित जांच',
  correctAnswer: 'बिल्कुल सही! बहुत बढ़िया।',
  tryAgain: 'सही नहीं है — मुख्य बातें पढ़ें और फिर प्रयास करें।',
  aiTutorTitle: 'AI वित्तीय गुरु',
  aiTutorSubtitle: 'बजट, बचत, UPI सुरक्षा या निवेश के बारे में अपनी भाषा में पूछें।',
  askTutorPlaceholder: 'अपना वित्त प्रश्न पूछें...',
  send: 'भेजें',
  clearChat: 'चैट साफ करें',
  tutorWelcome: 'नमस्ते! मैं आपका फिनक्राफ्ट वित्तीय गुरु हूँ। बजट, इमरजेंसी फंड या इस महीने की बचत बढ़ाने के बारे में पूछें।',
  insightsToolsTitle: 'विश्लेषण और सुरक्षा उपकरण',
  insightsToolsSubtitle: 'खर्च चार्ट, माह सिम्युलेटर, स्कैम शील्ड और रिपोर्ट निर्यात।',
  spendingByCategory: 'श्रेणी के अनुसार खर्च',
  monthlyCashflow: 'मासिक आय और खर्च रुझान',
  surviveTheMonthTitle: 'महीना संभालें सिम्युलेटर',
  surviveTheMonthSubtitle: 'महीने के अंत से पहले बजट समायोजन का प्रभाव जांचें।',
  dailySpendAdjust: 'दैनिक खर्च बदलाव',
  plannedOneOff: 'आगामी एकमुश्त खर्च',
  extraIncome: 'अपेक्षित अतिरिक्त आय',
  cutDiscretionary: 'वैकल्पिक खर्च में कटौती',
  projectedEndBalance: 'महीने के अंत में अनुमानित शेष',
  projectedDailySafe: 'संशोधित दैनिक सुरक्षित खर्च',
  survivalStatusSafe: 'महीना संतुलित है',
  survivalStatusTight: 'सीमित गुंजाइश',
  survivalStatusDeficit: 'कमी का अनुमान',
  scamShieldTitle: 'स्कैम और धोखाधड़ी शील्ड',
  scamShieldSubtitle: 'सुरक्षा जांचने के लिए कोई भी UPI आईडी, संदिग्ध SMS या लिंक पेस्ट करें।',
  scamInputPlaceholder: 'UPI आईडी (जैसे: cashback@ybl), SMS संदेश या URL पेस्ट करें...',
  analyzeRisk: 'सुरक्षा जांचें',
  analyzing: 'जांच हो रही है...',
  trySafeExample: 'सुरक्षित SMS नमूना',
  tryScamExample: 'स्कैम अलर्ट नमूना',
  riskSafe: 'कम जोखिम / सुरक्षित प्रतीत होता है',
  riskCaution: 'सावधानी आवश्यक',
  riskHigh: 'उच्च जोखिम / संभावित धोखाधड़ी',
  redFlagsFound: 'दिखाई देने वाले संकेत',
  safeNextSteps: 'सुझाए गए सुरक्षित कदम',
  exportTitle: 'वित्तीय रिकॉर्ड निर्यात',
  exportSubtitle: 'अपनी खाता बही और मासिक सारांश CSV या PDF के रूप में डाउनलोड करें।',
  exportCsv: 'CSV डाउनलोड करें',
  exportPdf: 'PDF रिपोर्ट डाउनलोड करें',
  settingsTitle: 'प्रोफ़ाइल और सेटिंग्स',
  settingsSubtitle: 'अपना खाता विवरण, बजट सीमा, मुख्य मुद्रा और भाषा अपडेट करें।',
  profileDetails: 'खाता प्रोफ़ाइल',
  budgetPreferences: 'मुद्रा और बजट आधार',
  saveChanges: 'परिवर्तन सहेजें',
  changesSaved: 'सेटिंग्स सफलतापूर्वक अपडेट हो गईं।',
  signOut: 'साइन आउट',
  accountEmail: 'Google खाता ईमेल',
  profilePhoto: 'प्रोफ़ाइल फोटो',
  uploadPhoto: 'फोटो अपलोड करें',
  removePhoto: 'हटाएं',
  photoHint: 'JPG, PNG या WebP · स्वतः वर्गाकार में समायोजित',
  loadingWorkspace: 'आपका फिनक्राफ्ट कार्यक्षेत्र लोड हो रहा है...',
  errorTitle: 'कुछ गलत हो गया',
  retry: 'पुनः प्रयास करें',
  offlineBanner: 'ऑफ़लाइन मोड — सहेजा गया डेटा दिख रहा है। बदलाव डिवाइस पर सहेजे जाएंगे और इंटरनेट आने पर सिंक होंगे।',
  syncingChanges: 'ऑफ़लाइन बदलाव सिंक हो रहे हैं...',
  backOnlineSynced: 'फिर से ऑनलाइन — आपका डेटा सिंक हो गया है।',
  offlineAiUnavailable: 'इस AI सुविधा के लिए इंटरनेट आवश्यक है। बाकी सभी सुविधाएं ऑफ़लाइन काम करती हैं।',
  offlineSignInUnavailable: 'पहली बार Google साइन इन करने के लिए इंटरनेट कनेक्शन आवश्यक है।',
  offlineManualHint: 'आप ऑफ़लाइन हैं। अभी लेनदेन जोड़ने के लिए मैनुअल जोड़ें का उपयोग करें — इंटरनेट आने पर यह अपने आप सिंक हो जाएगा।',
  appLockTitle: 'बायोमेट्रिक और PIN ऐप लॉक',
  appLockSubtitle: 'इस डिवाइस पर फ़िंगरप्रिंट, फेस आईडी या बैकअप PIN से अपने बैलेंस और खाता बही को सुरक्षित रखें।',
  appLockStatusOn: 'लॉक चालू है',
  appLockStatusOff: 'बंद',
  appLockLocalNote: 'केवल इस डिवाइस पर सुरक्षित रूप से सहेजा जाता है (ऑफ़लाइन भी काम करता है)। पहले 4–6 अंकों का PIN सेट करें।',
  appLockEnableBtn: 'ऐप लॉक चालू करें',
  appLockDisableBtn: 'लॉक बंद करें',
  appLockSetupTitle: 'बैकअप PIN बनाएं (4–6 अंक)',
  appLockChangePin: 'PIN बदलें',
  appLockEnterPin: 'नया PIN (4–6 अंक)',
  appLockConfirmPin: 'PIN की पुष्टि करें',
  appLockSavePin: 'सहेजें और चालू करें',
  appLockEnableBioCheckbox: 'इस डिवाइस पर फ़िंगरप्रिंट / फेस आईडी / Windows Hello भी जोड़ें',
  appLockBioUnavailable: 'इस डिवाइस पर बायोमेट्रिक सेंसर नहीं मिला, इसलिए आपका सुरक्षित PIN लॉक काम करेगा।',
  appLockIframeNotice: 'एम्बेडेड प्रीव्यू फ़्रेम में ब्राउज़र बायोमेट्रिक प्रॉम्प्ट को सीमित कर सकते हैं। यहां PIN काम करता है, और सीधे ब्राउज़र या इंस्टॉल किए गए ऐप में फ़िंगरप्रिंट / फेस आईडी काम करता है।',
  appLockBiometricToggle: 'डिवाइस बायोमेट्रिक्स',
  appLockBioActiveHint: 'त्वरित अनलॉक के लिए फ़िंगरप्रिंट / फेस आईडी चालू है।',
  appLockBioInactiveHint: 'अभी अनलॉक के लिए बैकअप PIN उपयोग हो रहा है।',
  appLockEnableBio: 'बायोमेट्रिक चालू करें',
  appLockDisableBio: 'बायोमेट्रिक बंद करें',
  appLockAutoLockLabel: 'ऐप छोड़ने पर ऑटो-लॉक',
  appLockDelayImmediate: 'तुरंत',
  appLockDelay1m: '1 मिनट बाद',
  appLockDelay5m: '5 मिनट बाद',
  appLockLockNow: 'अभी लॉक करें',
  appLockPinInvalid: 'कृपया 4 से 6 अंकों का संख्यात्मक PIN दर्ज करें।',
  appLockPinMismatch: 'PIN मेल नहीं खाते। कृपया फिर से दर्ज करें।',
  appLockPinSavedFallback: 'PIN लॉक चालू हो गया है। यहां बायोमेट्रिक सेटअप उपलब्ध न होने के कारण छोड़ा गया।',
  appLockEnabledSuccess: 'इस डिवाइस पर ऐप लॉक चालू हो गया है।',
  appLockDisabledSuccess: 'ऐप लॉक बंद कर दिया गया है।',
  appLockPinUpdated: 'बैकअप PIN सफलतापूर्वक अपडेट हो गया।',
  appLockBioEnabled: 'डिवाइस बायोमेट्रिक अनलॉक चालू हो गया।',
  appLockBioDisabled: 'बायोमेट्रिक अनलॉक बंद हो गया (PIN चालू रहेगा)।',
  appLockLockedTitle: 'फिनक्राफ्ट लॉक है',
  appLockLockedBiometricHint: 'फ़िंगरप्रिंट / फेस आईडी से अनलॉक करें या अपना PIN दर्ज करें।',
  appLockLockedPinHint: 'अपना कार्यक्षेत्र खोलने के लिए PIN दर्ज करें।',
  appLockUseBiometric: 'बायोमेट्रिक से अनलॉक करें',
  appLockVerifying: 'जांच हो रही है...',
  appLockWrongPin: 'गलत PIN। कृपया पुनः प्रयास करें।',
  appLockTooManyAttempts: 'बहुत अधिक गलत प्रयास। {seconds} सेकंड बाद प्रयास करें।',
  appLockForgotSignOut: 'PIN भूल गए? साइन आउट करें',
};

export const TRANSLATIONS: Record<LanguageCode, Translations> = { en, kn, hi };
