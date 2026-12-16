import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Search, Trash2, Wallet as WalletIcon, Edit3, Check } from 'lucide-react';
import type { Category, CurrencyCode, Transaction, TransactionType, UserProfile, Wallet } from '../types';
import { CURRENCY_LIST, convertCurrency, formatMoney } from '../utils/currency';
import { TRANSLATIONS } from '../i18n/translations';
import {
  addCategory,
  addWallet,
  removeCategory,
  removeTransaction,
  removeWallet,
  updateCategoryLimit,
  updateWallet,
} from '../services/firestoreService';

interface LedgerViewProps {
  profile: UserProfile;
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
  initialSubTab?: string;
  onOpenQuickLog: () => void;
}

export function LedgerView({
  profile,
  wallets,
  categories,
  transactions,
  initialSubTab,
  onOpenQuickLog,
}: LedgerViewProps) {
  const t = TRANSLATIONS[profile.language];
  const primary = profile.primaryCurrency;

  const [subTab, setSubTab] = useState<'transactions' | 'categories' | 'wallets'>(
    initialSubTab === 'categories' || initialSubTab === 'wallets' ? initialSubTab : 'transactions'
  );

  useEffect(() => {
    if (initialSubTab === 'transactions' || initialSubTab === 'categories' || initialSubTab === 'wallets') {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  // Transaction filters
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Add Category state
  const [catName, setCatName] = useState('');
  const [catType, setCatType] = useState<TransactionType>('expense');
  const [catLimit, setCatLimit] = useState('5000');
  const [catColor, setCatColor] = useState('#059669');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatLimit, setEditingCatLimit] = useState('');

  // Add/Edit Wallet state
  const [walletName, setWalletName] = useState('');
  const [walletCurrency, setWalletCurrency] = useState<CurrencyCode>('USD');
  const [walletBalance, setWalletBalance] = useState('0');
  const [walletBank, setWalletBank] = useState('');
  const [editingWalletId, setEditingWalletId] = useState<string | null>(null);
  const [editWalBalance, setEditWalBalance] = useState('');

  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const extractErr = (err: unknown, fallback: string) => {
    const raw = err instanceof Error ? err.message : String(err);
    try {
      const parsed = JSON.parse(raw);
      if (parsed?.error) return String(parsed.error);
    } catch {
      // ignore
    }
    return raw || fallback;
  };

  const now = new Date();
  const currentMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const filteredTx = transactions.filter((tx) => {
    if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
    if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const hay = `${tx.merchant} ${tx.category} ${tx.note}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setActionError(null);
    setBusyId('add-cat');
    try {
      await addCategory(profile.uid, {
        name: catName,
        type: catType,
        budgetLimit: catType === 'expense' ? Number(catLimit) || 0 : 0,
        color: catColor,
        icon: 'tag',
      });
      setCatName('');
      setCatLimit('5000');
    } catch (err) {
      setActionError(extractErr(err, 'Unable to add category.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveCatLimit = async (cat: Category) => {
    setActionError(null);
    setBusyId(cat.id);
    try {
      await updateCategoryLimit(profile.uid, cat, Number(editingCatLimit) || 0);
      setEditingCatId(null);
    } catch (err) {
      setActionError(extractErr(err, 'Unable to update category limit.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleAddWallet = async (e: FormEvent) => {
    e.preventDefault();
    if (!walletName.trim()) return;
    setActionError(null);
    setBusyId('add-wal');
    try {
      await addWallet(profile.uid, {
        name: walletName,
        currency: walletCurrency,
        balance: Number(walletBalance) || 0,
        institution: walletBank || 'Account',
      });
      setWalletName('');
      setWalletBalance('0');
      setWalletBank('');
    } catch (err) {
      setActionError(extractErr(err, 'Unable to add wallet account.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveWalletBalance = async (w: Wallet) => {
    setActionError(null);
    setBusyId(w.id);
    try {
      await updateWallet(profile.uid, w.id, {
        name: w.name,
        currency: w.currency,
        balance: Number(editWalBalance) || 0,
        institution: w.institution,
      });
      setEditingWalletId(null);
    } catch (err) {
      setActionError(extractErr(err, 'Unable to update wallet balance.'));
    } finally {
      setBusyId(null);
    }
  };

  const sourceLabel = (src: Transaction['source']) => {
    if (src === 'voice') return t.sourceVoice;
    if (src === 'sms') return t.sourceSms;
    if (src === 'receipt') return t.sourceReceipt;
    return t.sourceManual;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t.ledgerTitle}</h1>
          <p className="text-sm text-slate-600 mt-1">{t.ledgerSubtitle}</p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-white/80 border border-slate-200">
          {(['transactions', 'categories', 'wallets'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setSubTab(tab)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                subTab === tab
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab === 'transactions'
                ? t.subTabTransactions
                : tab === 'categories'
                  ? t.subTabCategories
                  : t.subTabWallets}
            </button>
          ))}
        </div>
      </div>

      {actionError && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-medium text-rose-800">
          {actionError}
        </div>
      )}

      {/* Sub-tab 1: Transactions */}
      {subTab === 'transactions' && (
        <section className="glass-card rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.searchTransactions}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | TransactionType)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900"
            >
              <option value="all">{t.allTypes}</option>
              <option value="expense">{t.expense}</option>
              <option value="income">{t.income}</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900"
            >
              <option value="all">{t.allCategories}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onOpenQuickLog}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>{t.quickLog}</span>
            </button>
          </div>

          {filteredTx.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-slate-500 mb-4">{t.noTransactionsYet}</p>
              <button
                type="button"
                onClick={onOpenQuickLog}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t.logFirstTransaction}</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 text-xs font-semibold text-slate-500">
                    <th className="py-3 pr-4">{t.date}</th>
                    <th className="py-3 pr-4">{t.merchantPayee}</th>
                    <th className="py-3 pr-4">{t.category}</th>
                    <th className="py-3 pr-4 text-right">{t.amount}</th>
                    <th className="py-3 text-right">{t.delete}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 text-sm">
                  {filteredTx.map((tx) => (
                    <tr key={tx.id} className="hover:bg-emerald-50/40 transition-colors">
                      <td className="py-3 pr-4 font-num text-xs text-slate-600 whitespace-nowrap">
                        {tx.date}
                      </td>
                      <td className="py-3 pr-4">
                        <div className="font-semibold text-slate-900">{tx.merchant}</div>
                        {tx.note && <div className="text-xs text-slate-500 truncate max-w-xs">{tx.note}</div>}
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-600 whitespace-nowrap">
                        {tx.category} · {sourceLabel(tx.source)}
                      </td>
                      <td className="py-3 pr-4 text-right font-num font-bold whitespace-nowrap">
                        <span className={tx.type === 'income' ? 'text-emerald-700' : 'text-slate-900'}>
                          {formatMoney(tx.type === 'income' ? tx.amount : -tx.amount, tx.currency, {
                            showSign: true,
                          })}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          disabled={busyId === tx.id}
                          onClick={async () => {
                            setActionError(null);
                            setBusyId(tx.id);
                            try {
                              await removeTransaction(profile.uid, tx, wallets);
                            } catch (err) {
                              setActionError(extractErr(err, 'Unable to delete transaction.'));
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          aria-label={t.delete}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Sub-tab 2: Categories */}
      {subTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-4 glass-card rounded-3xl p-6 h-fit">
            <h2 className="text-base font-bold text-slate-900 mb-4">{t.addCategory}</h2>
            <form onSubmit={handleAddCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t.categoryName}</label>
                <input
                  type="text"
                  required
                  maxLength={50}
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Subscriptions"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t.expense} / {t.income}</label>
                  <select
                    value={catType}
                    onChange={(e) => setCatType(e.target.value as TransactionType)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900"
                  >
                    <option value="expense">{t.expense}</option>
                    <option value="income">{t.income}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t.monthlyLimit}</label>
                  <input
                    type="number"
                    min={0}
                    disabled={catType === 'income'}
                    value={catLimit}
                    onChange={(e) => setCatLimit(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-num text-slate-900 disabled:bg-slate-100"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                {['#059669', '#0ea5e9', '#6366f1', '#f59e0b', '#ec4899', '#14b8a6'].map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setCatColor(col)}
                    className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                      catColor === col ? 'border-slate-900 scale-110' : 'border-white'
                    }`}
                    style={{ backgroundColor: col }}
                    aria-label={`Color ${col}`}
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={busyId === 'add-cat'}
                className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 cursor-pointer"
              >
                {t.addCategory}
              </button>
            </form>
          </section>

          <section className="lg:col-span-8 glass-card rounded-3xl p-6 space-y-4">
            <div className="divide-y divide-slate-200/60">
              {categories.map((cat) => {
                const spentThisMonth = transactions
                  .filter(
                    (tx) =>
                      tx.date.startsWith(currentMonthPrefix) &&
                      tx.type === cat.type &&
                      tx.category.toLowerCase() === cat.name.toLowerCase()
                  )
                  .reduce((s, tx) => s + tx.amountInPrimary, 0);
                const pct = cat.budgetLimit > 0 ? Math.min(100, (spentThisMonth / cat.budgetLimit) * 100) : 0;

                return (
                  <div key={cat.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-3 h-3 rounded-sm shrink-0"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span className="text-sm font-semibold text-slate-900">{cat.name}</span>
                        <span className="text-xs text-slate-500">
                          · {cat.type === 'income' ? t.income : t.expense}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {editingCatId === cat.id ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min={0}
                              value={editingCatLimit}
                              onChange={(e) => setEditingCatLimit(e.target.value)}
                              className="w-24 px-2 py-1 rounded-lg border border-slate-300 text-xs font-num"
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveCatLimit(cat)}
                              className="p-1.5 rounded-lg bg-emerald-600 text-white cursor-pointer"
                              aria-label={t.save}
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <span className="text-xs font-num text-slate-700">
                              {formatMoney(spentThisMonth, primary)}
                              {cat.type === 'expense' && cat.budgetLimit > 0
                                ? ` / ${formatMoney(cat.budgetLimit, primary)}`
                                : ''}
                            </span>
                            {cat.type === 'expense' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCatId(cat.id);
                                  setEditingCatLimit(String(cat.budgetLimit));
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                                aria-label={t.edit}
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </>
                        )}

                        <button
                          type="button"
                          onClick={async () => {
                            setActionError(null);
                            try {
                              await removeCategory(profile.uid, cat.id);
                            } catch (err) {
                              setActionError(extractErr(err, 'Unable to remove category.'));
                            }
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          aria-label={t.delete}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {cat.type === 'expense' && cat.budgetLimit > 0 && (
                      <div className="h-2 w-full rounded-full bg-slate-200/70 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            pct >= 100 ? 'bg-rose-600' : pct >= 80 ? 'bg-amber-500' : 'bg-emerald-600'
                          }`}
                          style={{ width: `${Math.round(pct)}%` }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Sub-tab 3: Currency Accounts / Wallets */}
      {subTab === 'wallets' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-4 glass-card rounded-3xl p-6 h-fit">
            <h2 className="text-base font-bold text-slate-900 mb-4">{t.addWallet}</h2>
            <form onSubmit={handleAddWallet} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t.walletName}</label>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={walletName}
                  onChange={(e) => setWalletName(e.target.value)}
                  placeholder="e.g. Travel USD Card"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t.currency}</label>
                  <select
                    value={walletCurrency}
                    onChange={(e) => setWalletCurrency(e.target.value as CurrencyCode)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900"
                  >
                    {CURRENCY_LIST.map((code) => (
                      <option key={code} value={code}>
                        {code}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t.currentBalance}</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={walletBalance}
                    onChange={(e) => setWalletBalance(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-num text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t.institutionBank}</label>
                <input
                  type="text"
                  maxLength={60}
                  value={walletBank}
                  onChange={(e) => setWalletBank(e.target.value)}
                  placeholder="e.g. HDFC Bank, Wise"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900"
                />
              </div>

              <button
                type="submit"
                disabled={busyId === 'add-wal'}
                className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 cursor-pointer"
              >
                {t.addWallet}
              </button>
            </form>
          </section>

          <section className="lg:col-span-8 glass-card rounded-3xl p-6 space-y-3">
            {wallets.map((w) => {
              const converted = convertCurrency(w.balance, w.currency, primary);
              return (
                <div
                  key={w.id}
                  className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-white/80 border border-slate-200/70"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <WalletIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{w.name}</div>
                      <div className="text-xs text-slate-500">
                        {w.currency} · {w.institution || 'Account'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {editingWalletId === w.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          step="any"
                          value={editWalBalance}
                          onChange={(e) => setEditWalBalance(e.target.value)}
                          className="w-28 px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm font-num"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveWalletBalance(w)}
                          className="p-2 rounded-lg bg-emerald-600 text-white cursor-pointer"
                          aria-label={t.save}
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="text-right">
                        <div className="text-base font-bold font-num text-slate-900">
                          {formatMoney(w.balance, w.currency)}
                        </div>
                        {w.currency !== primary && (
                          <div className="text-xs font-num text-slate-500">
                            ≈ {formatMoney(converted, primary)}
                          </div>
                        )}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setEditingWalletId(w.id);
                        setEditWalBalance(String(w.balance));
                      }}
                      className="p-2 rounded-lg text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                      aria-label={t.edit}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    {wallets.length > 1 && (
                      <button
                        type="button"
                        onClick={async () => {
                          setActionError(null);
                          try {
                            await removeWallet(profile.uid, w.id);
                          } catch (err) {
                            setActionError(extractErr(err, 'Unable to remove wallet.'));
                          }
                        }}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        aria-label={t.delete}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        </div>
      )}
    </div>
  );
}
