import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import type { Category, FraudAssessment, Transaction, UserProfile, Wallet } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { convertCurrency, formatMoney } from '../utils/currency';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface InsightsViewProps {
  profile: UserProfile;
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
}

const PALETTE = ['#059669', '#0ea5e9', '#6366f1', '#f59e0b', '#ec4899', '#14b8a6', '#64748b'];

export function InsightsView({ profile, wallets, categories, transactions }: InsightsViewProps) {
  const t = TRANSLATIONS[profile.language];
  const isOnline = useOnlineStatus();
  const primary = profile.primaryCurrency;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const currentMonthPrefix = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const daysLeft = Math.max(1, daysInMonth - now.getDate() + 1);

  const monthExpenses = useMemo(
    () =>
      transactions
        .filter((tx) => tx.date.startsWith(currentMonthPrefix) && tx.type === 'expense')
        .reduce((s, tx) => s + tx.amountInPrimary, 0),
    [transactions, currentMonthPrefix]
  );

  // Category Breakdown for Donut Chart
  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const tx of transactions) {
      if (tx.type !== 'expense') continue;
      if (!tx.date.startsWith(currentMonthPrefix)) continue;
      map.set(tx.category, (map.get(tx.category) || 0) + tx.amountInPrimary);
    }
    const entries = Array.from(map.entries())
      .map(([name, amount], idx) => {
        const matched = categories.find((c) => c.name.toLowerCase() === name.toLowerCase());
        return {
          name,
          amount,
          color: matched?.color || PALETTE[idx % PALETTE.length],
        };
      })
      .sort((a, b) => b.amount - a.amount);
    const total = entries.reduce((s, e) => s + e.amount, 0);
    return { entries, total };
  }, [transactions, categories, currentMonthPrefix]);

  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null);

  // 6-Month Cashflow Bars
  const monthlySeries = useMemo(() => {
    const buckets: Array<{ key: string; label: string; income: number; expense: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short' });
      buckets.push({ key, label, income: 0, expense: 0 });
    }
    for (const tx of transactions) {
      const prefix = tx.date.slice(0, 7);
      const b = buckets.find((item) => item.key === prefix);
      if (b) {
        if (tx.type === 'income') b.income += tx.amountInPrimary;
        else b.expense += tx.amountInPrimary;
      }
    }
    const maxVal = Math.max(
      profile.monthlyIncome || 1000,
      ...buckets.flatMap((b) => [b.income, b.expense])
    );
    return { buckets, maxVal };
  }, [transactions, profile.monthlyIncome, currentYear, currentMonth]);

  // Survive the Month Simulator state
  const stepUnit = primary === 'USD' || primary === 'EUR' || primary === 'GBP' ? 50 : 500;
  const [dailyAdjust, setDailyAdjust] = useState(0);
  const [plannedOneOff, setPlannedOneOff] = useState(0);
  const [extraIncome, setExtraIncome] = useState(0);
  const [cutPct, setCutPct] = useState(0);

  const baselineRemaining = profile.monthlyBudget - monthExpenses;
  const baselineDaily = Math.max(0, baselineRemaining / daysLeft);
  const adjustedDailyAllowance = Math.max(0, baselineDaily * (1 - cutPct / 100) + dailyAdjust);
  const projectedMonthSpend =
    monthExpenses + adjustedDailyAllowance * daysLeft + plannedOneOff;
  const projectedEndRemaining = profile.monthlyBudget + extraIncome - projectedMonthSpend;

  const survivalStatus: 'safe' | 'tight' | 'deficit' =
    projectedEndRemaining < 0
      ? 'deficit'
      : projectedEndRemaining < profile.monthlyBudget * 0.1
        ? 'tight'
        : 'safe';

  // Scam & Fraud Shield state
  const [scamInput, setScamInput] = useState('');
  const [scamBusy, setScamBusy] = useState(false);
  const [scamError, setScamError] = useState<string | null>(null);
  const [assessment, setAssessment] = useState<FraudAssessment | null>(null);

  const runFraudCheck = async () => {
    if (!isOnline) {
      setScamError(t.offlineAiUnavailable);
      return;
    }
    if (!scamInput.trim()) return;
    setScamError(null);
    setScamBusy(true);
    try {
      const res = await fetch('/api/ai/fraud-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: scamInput.trim(),
          checkType: 'auto',
          language: profile.language,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Fraud analysis failed.');
      setAssessment(json.assessment || null);
    } catch (err) {
      setScamError(err instanceof Error ? err.message : 'Unable to check safety.');
    } finally {
      setScamBusy(false);
    }
  };

  // CSV Export
  const handleExportCsv = () => {
    const headers = ['Date', 'Type', 'Merchant', 'Category', 'Amount', 'Currency', 'PrimaryAmount', 'PrimaryCurrency', 'Source', 'Note'];
    const escapeCell = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    const rows = transactions.map((tx) =>
      [
        tx.date,
        tx.type,
        tx.merchant,
        tx.category,
        tx.amount,
        tx.currency,
        tx.amountInPrimary,
        primary,
        tx.source,
        tx.note,
      ]
        .map(escapeCell)
        .join(',')
    );
    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fincraft-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // PDF Export
  const handleExportPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const safeAscii = (s: string) => s.replace(/[^\x20-\x7E]/g, '?');
    const netBalance = wallets.reduce((s, w) => s + convertCurrency(w.balance, w.currency, primary), 0);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(5, 150, 105);
    doc.text('FinCraft Financial Statement', 40, 48);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text(`Account: ${safeAscii(profile.name)} (${safeAscii(profile.email)})`, 40, 68);
    doc.text(`Generated: ${new Date().toISOString().slice(0, 10)}  |  Primary Currency: ${primary}`, 40, 84);

    doc.setDrawColor(226, 232, 240);
    doc.line(40, 96, 555, 96);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(`Net Balance: ${primary} ${netBalance.toFixed(2)}`, 40, 118);
    doc.text(`Monthly Budget: ${primary} ${profile.monthlyBudget.toFixed(2)}`, 220, 118);
    doc.text(`Month Spent: ${primary} ${monthExpenses.toFixed(2)}`, 400, 118);

    doc.line(40, 132, 555, 132);

    // Table header
    let y = 154;
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('DATE', 40, y);
    doc.text('MERCHANT', 115, y);
    doc.text('CATEGORY', 275, y);
    doc.text('TYPE', 395, y);
    doc.text('AMOUNT', 480, y);

    y += 16;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);

    for (const tx of transactions.slice(0, 35)) {
      if (y > 780) {
        doc.addPage();
        y = 48;
      }
      doc.text(tx.date, 40, y);
      doc.text(safeAscii(tx.merchant).slice(0, 26), 115, y);
      doc.text(safeAscii(tx.category).slice(0, 20), 275, y);
      doc.text(tx.type.toUpperCase(), 395, y);
      const signed = `${tx.type === 'income' ? '+' : '-'}${tx.currency} ${tx.amount.toFixed(2)}`;
      doc.text(signed, 480, y);
      y += 18;
    }

    doc.save(`fincraft-statement-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  // SVG Donut geometry
  const donutRadius = 56;
  const donutCirc = 2 * Math.PI * donutRadius;
  let cumulativeFrac = 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t.insightsToolsTitle}</h1>
        <p className="text-sm text-slate-600 mt-1">{t.insightsToolsSubtitle}</p>
      </div>

      {/* Row 1: Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Spending by Category Donut */}
        <section className="lg:col-span-5 glass-card rounded-3xl p-6">
          <h2 className="text-base font-bold text-slate-900 mb-4">{t.spendingByCategory}</h2>

          {categoryBreakdown.entries.length === 0 ? (
            <p className="text-sm text-slate-500 py-12 text-center">{t.noTransactionsYet}</p>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 150 150" className="w-40 h-40 -rotate-90">
                  {categoryBreakdown.entries.map((item) => {
                    const frac = categoryBreakdown.total > 0 ? item.amount / categoryBreakdown.total : 0;
                    const strokeLen = frac * donutCirc;
                    const offset = -cumulativeFrac * donutCirc;
                    cumulativeFrac += frac;
                    const active = hoveredSlice === item.name;
                    return (
                      <circle
                        key={item.name}
                        cx="75"
                        cy="75"
                        r={donutRadius}
                        fill="none"
                        stroke={item.color}
                        strokeWidth={active ? 22 : 18}
                        strokeDasharray={`${strokeLen} ${donutCirc}`}
                        strokeDashoffset={offset}
                        onMouseEnter={() => setHoveredSlice(item.name)}
                        onMouseLeave={() => setHoveredSlice(null)}
                        className="transition-all cursor-pointer"
                      />
                    );
                  })}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                  <span className="text-[11px] text-slate-500">
                    {hoveredSlice || t.thisMonthSpent}
                  </span>
                  <span className="text-sm font-bold font-num text-slate-900">
                    {formatMoney(
                      hoveredSlice
                        ? categoryBreakdown.entries.find((e) => e.name === hoveredSlice)?.amount || 0
                        : categoryBreakdown.total,
                      primary,
                      { compact: true }
                    )}
                  </span>
                </div>
              </div>

              <div className="flex-1 w-full space-y-2.5">
                {categoryBreakdown.entries.slice(0, 6).map((item) => {
                  const pct = Math.round((item.amount / categoryBreakdown.total) * 100);
                  return (
                    <div
                      key={item.name}
                      onMouseEnter={() => setHoveredSlice(item.name)}
                      onMouseLeave={() => setHoveredSlice(null)}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-xs shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-slate-700 font-medium truncate">{item.name}</span>
                      </div>
                      <span className="font-num font-semibold text-slate-900 shrink-0">
                        {formatMoney(item.amount, primary)} · {pct}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Monthly Cashflow Trend Bar Chart */}
        <section className="lg:col-span-7 glass-card rounded-3xl p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-base font-bold text-slate-900">{t.monthlyCashflow}</h2>
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" />
                {t.income}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-sky-500" />
                {t.expense}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-3 items-end h-44 pt-4 border-b border-slate-200/80 pb-2">
            {monthlySeries.buckets.map((b) => {
              const incH = Math.max(4, Math.round((b.income / monthlySeries.maxVal) * 120));
              const expH = Math.max(4, Math.round((b.expense / monthlySeries.maxVal) * 120));
              return (
                <div key={b.key} className="flex flex-col items-center justify-end h-full gap-2">
                  <div className="flex items-end gap-1.5 h-32">
                    <div
                      title={`${t.income}: ${formatMoney(b.income, primary)}`}
                      className="w-3.5 sm:w-4 rounded-t-md bg-emerald-600/90 transition-all"
                      style={{ height: `${b.income > 0 ? incH : 4}px` }}
                    />
                    <div
                      title={`${t.expense}: ${formatMoney(b.expense, primary)}`}
                      className="w-3.5 sm:w-4 rounded-t-md bg-sky-500/85 transition-all"
                      style={{ height: `${b.expense > 0 ? expH : 4}px` }}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-slate-600">{b.label}</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Row 2: Survive the Month Simulator + Scam & Fraud Shield */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Survive the Month Simulator */}
        <section className="lg:col-span-6 glass-card rounded-3xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-emerald-700" />
                <h2 className="text-base font-bold text-slate-900">{t.surviveTheMonthTitle}</h2>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">{t.surviveTheMonthSubtitle}</p>
            </div>
            <div
              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                survivalStatus === 'deficit'
                  ? 'text-rose-700'
                  : survivalStatus === 'tight'
                    ? 'text-amber-700'
                    : 'text-emerald-700'
              }`}
            >
              {survivalStatus === 'safe' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span>
                {survivalStatus === 'deficit'
                  ? t.survivalStatusDeficit
                  : survivalStatus === 'tight'
                    ? t.survivalStatusTight
                    : t.survivalStatusSafe}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <span className="text-slate-700">{t.cutDiscretionary}</span>
                <span className="font-num font-bold text-emerald-700">{cutPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={60}
                step={5}
                value={cutPct}
                onChange={(e) => setCutPct(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <span className="text-slate-700">{t.dailySpendAdjust}</span>
                <span className="font-num font-bold text-slate-900">
                  {formatMoney(dailyAdjust, primary, { showSign: true })}
                </span>
              </div>
              <input
                type="range"
                min={-stepUnit * 4}
                max={stepUnit * 4}
                step={stepUnit / 5}
                value={dailyAdjust}
                onChange={(e) => setDailyAdjust(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.plannedOneOff}
                </label>
                <input
                  type="number"
                  min={0}
                  value={plannedOneOff}
                  onChange={(e) => setPlannedOneOff(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-num"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.extraIncome}
                </label>
                <input
                  type="number"
                  min={0}
                  value={extraIncome}
                  onChange={(e) => setExtraIncome(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-num"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200/70">
            <div>
              <div className="text-xs text-slate-500">{t.projectedEndBalance}</div>
              <div
                className={`text-xl font-bold font-num mt-1 ${
                  projectedEndRemaining >= 0 ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {formatMoney(projectedEndRemaining, primary)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">{t.projectedDailySafe}</div>
              <div className="text-xl font-bold font-num text-slate-900 mt-1">
                {formatMoney(adjustedDailyAllowance, primary)}
              </div>
            </div>
          </div>
        </section>

        {/* Scam & Fraud Shield */}
        <section className="lg:col-span-6 glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                <h2 className="text-base font-bold text-slate-900">{t.scamShieldTitle}</h2>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">{t.scamShieldSubtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                setScamInput(
                  'Your HDFC Bank A/c XX4821 has been credited with INR 1,500.00 from PhonePe Merchant Refund.'
                )
              }
              className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-medium hover:bg-emerald-100 cursor-pointer"
            >
              {t.trySafeExample}
            </button>
            <button
              type="button"
              onClick={() =>
                setScamInput(
                  'URGENT: Your KYC is suspended today! Update PAN immediately at http://sbi-kyc-verify-bonus.xyz or approve collect request from refund-desk99@ybl to claim Rs 4999.'
                )
              }
              className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-800 text-xs font-medium hover:bg-rose-100 cursor-pointer"
            >
              {t.tryScamExample}
            </button>
          </div>

          <textarea
            rows={3}
            value={scamInput}
            onChange={(e) => setScamInput(e.target.value)}
            placeholder={t.scamInputPlaceholder}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />

          <div className="flex justify-end">
            <button
              type="button"
              disabled={scamBusy || !scamInput.trim() || !isOnline}
              onClick={runFraudCheck}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
            >
              {scamBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldAlert className="w-4 h-4" />}
              <span>{scamBusy ? t.analyzing : t.analyzeRisk}</span>
            </button>
          </div>

          {!isOnline && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 text-xs text-amber-900">
              {t.offlineAiUnavailable}
            </div>
          )}

          {scamError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs text-rose-800">
              {scamError}
            </div>
          )}

          {assessment && (
            <div
              className={`rounded-2xl p-4 border space-y-3 ${
                assessment.riskLevel === 'high_risk'
                  ? 'bg-rose-50/80 border-rose-200'
                  : assessment.riskLevel === 'caution'
                    ? 'bg-amber-50/80 border-amber-200'
                    : 'bg-emerald-50/80 border-emerald-200'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="text-sm font-bold text-slate-900">{assessment.verdictTitle}</div>
                <div className="text-xs font-num font-bold text-slate-800">
                  {assessment.riskLevel === 'high_risk'
                    ? t.riskHigh
                    : assessment.riskLevel === 'caution'
                      ? t.riskCaution
                      : t.riskSafe}{' '}
                  ({Math.round(assessment.score)}/100)
                </div>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{assessment.summary}</p>

              {assessment.redFlags?.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-slate-900 mb-1">{t.redFlagsFound}</div>
                  <ul className="list-disc pl-4 text-xs text-slate-700 space-y-0.5">
                    {assessment.redFlags.map((flag, idx) => (
                      <li key={idx}>{flag}</li>
                    ))}
                  </ul>
                </div>
              )}

              {assessment.safeNextSteps?.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-slate-900 mb-1">{t.safeNextSteps}</div>
                  <ul className="list-disc pl-4 text-xs text-slate-700 space-y-0.5">
                    {assessment.safeNextSteps.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Row 3: CSV / PDF Export */}
      <section className="glass-card rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <Download className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">{t.exportTitle}</h2>
            <p className="text-xs text-slate-600 mt-0.5">{t.exportSubtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-semibold hover:bg-emerald-50 hover:border-emerald-300 transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            <span>{t.exportCsv}</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>{t.exportPdf}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
