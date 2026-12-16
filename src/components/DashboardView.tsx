import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Mic,
  MessageSquareText,
  Plus,
  Receipt,
  Wallet as WalletIcon,
} from 'lucide-react';
import type { AppView, Category, Transaction, UserProfile, Wallet } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { convertCurrency, formatMoney } from '../utils/currency';
import type { QuickLogTab } from './QuickLogModal';

interface DashboardViewProps {
  profile: UserProfile;
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
  onOpenQuickLog: (tab?: QuickLogTab) => void;
  onNavigate: (view: AppView, subTab?: string) => void;
}

export function DashboardView({
  profile,
  wallets,
  categories,
  transactions,
  onOpenQuickLog,
  onNavigate,
}: DashboardViewProps) {
  const t = TRANSLATIONS[profile.language];
  const primary = profile.primaryCurrency;

  // Consolidated Total Net Balance across all multi-currency wallets
  const totalNetBalance = wallets.reduce(
    (sum, w) => sum + convertCurrency(w.balance, w.currency, primary),
    0
  );

  const now = new Date();
  const currentMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const monthTransactions = transactions.filter((tx) => tx.date.startsWith(currentMonthPrefix));

  const monthIncome = monthTransactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + (tx.amountInPrimary || convertCurrency(tx.amount, tx.currency, primary)), 0);

  const monthSpent = monthTransactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + (tx.amountInPrimary || convertCurrency(tx.amount, tx.currency, primary)), 0);

  // Safe-to-Spend Today Gauge math
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = Math.max(1, daysInMonth - now.getDate() + 1);
  const budget = Math.max(0, profile.monthlyBudget);
  const remainingBudget = budget - monthSpent;
  const safeDaily = remainingBudget > 0 ? remainingBudget / daysLeft : 0;

  const budgetRatio = budget > 0 ? monthSpent / budget : 0;
  const monthElapsedRatio = now.getDate() / daysInMonth;

  let paceStatus: 'track' | 'watch' | 'over' = 'track';
  if (budget > 0 && monthSpent > budget) {
    paceStatus = 'over';
  } else if (budget > 0 && (budgetRatio >= 0.8 || budgetRatio > monthElapsedRatio + 0.12)) {
    paceStatus = 'watch';
  }

  // Gauge arc calculation (0 to 100% remaining)
  const remainingPct = budget > 0 ? Math.max(0, Math.min(1, remainingBudget / budget)) : 1;
  const radius = 64;
  const circumference = Math.PI * radius; // Semi-circle arc
  const dashOffset = circumference * (1 - remainingPct);

  // Category limit alerts
  const categoryAlerts = categories
    .filter((c) => c.type === 'expense' && c.budgetLimit > 0)
    .map((cat) => {
      const catSpent = monthTransactions
        .filter((tx) => tx.type === 'expense' && tx.category.toLowerCase() === cat.name.toLowerCase())
        .reduce((s, tx) => s + tx.amountInPrimary, 0);
      return {
        name: cat.name,
        ratio: catSpent / cat.budgetLimit,
        spent: catSpent,
        limit: cat.budgetLimit,
      };
    })
    .filter((c) => c.ratio >= 0.85)
    .sort((a, b) => b.ratio - a.ratio);

  const recentTx = transactions.slice(0, 6);

  const sourceLabel = (src: Transaction['source']) => {
    if (src === 'voice') return t.sourceVoice;
    if (src === 'sms') return t.sourceSms;
    if (src === 'receipt') return t.sourceReceipt;
    return t.sourceManual;
  };

  return (
    <div className="space-y-6">
      {/* Row 1: Emerald Hero Balance Card + Safe-to-Spend Today Gauge */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Emerald Balance Card */}
        <section className="lg:col-span-7 emerald-hero-card rounded-3xl p-6 sm:p-8 text-white flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-emerald-100/90">
                {t.totalNetBalance} · {t.convertedTo} {primary}
              </p>
              <div className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold font-num tracking-tight mt-2">
                {formatMoney(totalNetBalance, primary)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenQuickLog('manual')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-emerald-800 text-xs font-bold hover:bg-emerald-50 transition-colors shadow-xs cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{t.quickLog}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-white/15">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-emerald-100/85 mb-1">
                <ArrowDownRight className="w-3.5 h-3.5 text-emerald-200" />
                <span>{t.thisMonthIncome}</span>
              </div>
              <div className="text-lg sm:text-xl font-semibold font-num">
                {formatMoney(monthIncome, primary)}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs text-emerald-100/85 mb-1">
                <ArrowUpRight className="w-3.5 h-3.5 text-amber-200" />
                <span>{t.thisMonthSpent}</span>
              </div>
              <div className="text-lg sm:text-xl font-semibold font-num">
                {formatMoney(monthSpent, primary)}
              </div>
            </div>
          </div>
        </section>

        {/* Safe-to-Spend Today Gauge Card */}
        <section className="lg:col-span-5 glass-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">{t.safeToSpendToday}</h2>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {daysLeft} {t.daysLeftInMonth}
              </p>
            </div>
            <div
              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                paceStatus === 'over'
                  ? 'text-rose-700'
                  : paceStatus === 'watch'
                    ? 'text-amber-700'
                    : 'text-emerald-700'
              }`}
            >
              {paceStatus === 'track' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span className="whitespace-nowrap">
                {paceStatus === 'over'
                  ? t.statusOverBudget
                  : paceStatus === 'watch'
                    ? t.statusWatchPace
                    : t.statusOnTrack}
              </span>
            </div>
          </div>

          {/* Radial SVG Semi-Circular Gauge */}
          <div className="flex flex-col items-center justify-center my-2">
            <svg viewBox="0 0 160 95" className="w-48 h-28 overflow-visible" aria-hidden="true">
              <path
                d="M 16 82 A 64 64 0 0 1 144 82"
                fill="none"
                stroke="rgba(148, 163, 184, 0.25)"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M 16 82 A 64 64 0 0 1 144 82"
                fill="none"
                stroke={
                  paceStatus === 'over'
                    ? '#e11d48'
                    : paceStatus === 'watch'
                      ? '#d97706'
                      : '#059669'
                }
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="-mt-9 text-center">
              <div className="text-2xl sm:text-3xl font-bold font-num text-slate-900">
                {formatMoney(safeDaily, primary)}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">{t.perDayRemaining}</div>
            </div>
          </div>

          {/* Quick Capture Shortcuts */}
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-200/70">
            <button
              type="button"
              onClick={() => onOpenQuickLog('voice')}
              className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-emerald-50/80 text-emerald-800 hover:bg-emerald-100 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Mic className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.tabVoice}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenQuickLog('sms')}
              className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-sky-50/80 text-sky-800 hover:bg-sky-100 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <MessageSquareText className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.tabSms}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenQuickLog('receipt')}
              className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-teal-50/80 text-teal-800 hover:bg-teal-100 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Receipt className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.tabReceipt}</span>
            </button>
          </div>
        </section>
      </div>

      {/* Row 2: Monthly Budget Pulse Bar & Limit Alerts */}
      <section className="glass-card rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">{t.monthlyBudgetPulse}</h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {formatMoney(monthSpent, primary)} / {formatMoney(budget, primary)} ({Math.round(budgetRatio * 100)}% {t.ofMonthlyBudget})
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500">
              {remainingBudget >= 0 ? t.remainingThisMonth : t.overBudgetBy}
            </div>
            <div
              className={`text-base font-bold font-num ${
                remainingBudget >= 0 ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {formatMoney(Math.abs(remainingBudget), primary)}
            </div>
          </div>
        </div>

        <div className="h-3 w-full rounded-full bg-slate-200/70 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              budgetRatio >= 1
                ? 'bg-rose-600'
                : budgetRatio >= 0.8
                  ? 'bg-amber-500'
                  : 'bg-emerald-600'
            }`}
            style={{ width: `${Math.min(100, Math.round(budgetRatio * 100))}%` }}
          />
        </div>

        {(budgetRatio >= 0.8 || categoryAlerts.length > 0) && (
          <div className="mt-4 space-y-2">
            {budgetRatio >= 1 ? (
              <div className="flex items-center gap-2.5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-medium text-rose-800">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{t.alertExceededLimit}</span>
              </div>
            ) : budgetRatio >= 0.8 ? (
              <div className="flex items-center gap-2.5 rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs font-medium text-amber-900">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                <span>{t.alertApproachingLimit}</span>
              </div>
            ) : null}

            {categoryAlerts.slice(0, 2).map((alert) => (
              <div
                key={alert.name}
                className="flex items-center justify-between gap-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80 px-4 py-2 text-xs text-amber-900"
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600" />
                  <span>
                    {t.alertCategoryLimit} <strong>{alert.name}</strong> ({Math.round(alert.ratio * 100)}%)
                  </span>
                </div>
                <span className="font-num font-semibold">
                  {formatMoney(alert.spent, primary)} / {formatMoney(alert.limit, primary)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Row 3: Multi-Currency Wallets + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Multi-Currency Wallets */}
        <section className="lg:col-span-5 glass-card rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-base font-bold text-slate-900">{t.multiCurrencyWallets}</h2>
              <button
                type="button"
                onClick={() => onNavigate('ledger', 'wallets')}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer whitespace-nowrap"
              >
                {t.manageAccounts}
              </button>
            </div>

            <div className="space-y-3">
              {wallets.map((wallet) => {
                const converted = convertCurrency(wallet.balance, wallet.currency, primary);
                return (
                  <div
                    key={wallet.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white/75 border border-slate-200/60"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                        <WalletIcon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 truncate">
                          {wallet.name}
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          {wallet.currency} · {wallet.institution || 'Account'}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold font-num text-slate-900">
                        {formatMoney(wallet.balance, wallet.currency)}
                      </div>
                      {wallet.currency !== primary && (
                        <div className="text-[11px] font-num text-slate-500">
                          ≈ {formatMoney(converted, primary)}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('ledger', 'wallets')}
            className="mt-4 w-full py-2.5 px-4 rounded-xl border border-dashed border-emerald-300 text-emerald-800 text-xs font-semibold hover:bg-emerald-50/70 transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.addWallet}</span>
          </button>
        </section>

        {/* Recent Activity */}
        <section className="lg:col-span-7 glass-card rounded-3xl p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-base font-bold text-slate-900">{t.recentActivity}</h2>
            <button
              type="button"
              onClick={() => onNavigate('ledger', 'transactions')}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer whitespace-nowrap"
            >
              {t.viewAllLedger}
            </button>
          </div>

          {recentTx.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-500 mb-4">{t.noTransactionsYet}</p>
              <button
                type="button"
                onClick={() => onOpenQuickLog('manual')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t.logFirstTransaction}</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200/60">
              {recentTx.map((tx) => (
                <div
                  key={tx.id}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {tx.merchant}
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-1.5 flex-wrap mt-0.5">
                      <span>{tx.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-num">{tx.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{sourceLabel(tx.source)}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div
                      className={`text-sm font-bold font-num ${
                        tx.type === 'income' ? 'text-emerald-700' : 'text-slate-900'
                      }`}
                    >
                      {formatMoney(tx.type === 'income' ? tx.amount : -tx.amount, tx.currency, {
                        showSign: true,
                      })}
                    </div>
                    {tx.currency !== primary && (
                      <div className="text-[11px] font-num text-slate-500">
                        ≈ {formatMoney(tx.amountInPrimary, primary)}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
