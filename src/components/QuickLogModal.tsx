import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Check,
  Loader2,
  MessageSquareText,
  Mic,
  MicOff,
  PenLine,
  Receipt,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import type {
  Category,
  CurrencyCode,
  LanguageCode,
  TransactionSource,
  TransactionType,
  Wallet,
} from '../types';
import { CURRENCY_LIST } from '../utils/currency';
import { TRANSLATIONS } from '../i18n/translations';
import { createTransaction } from '../services/firestoreService';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export type QuickLogTab = 'manual' | 'voice' | 'sms' | 'receipt';

interface QuickLogModalProps {
  isOpen: boolean;
  initialTab: QuickLogTab;
  uid: string;
  language: LanguageCode;
  primaryCurrency: CurrencyCode;
  wallets: Wallet[];
  categories: Category[];
  onClose: () => void;
}

interface ParsedDraft {
  type: TransactionType;
  amount: string;
  currency: CurrencyCode;
  category: string;
  merchant: string;
  note: string;
  date: string;
  walletId: string;
  source: TransactionSource;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function QuickLogModal({
  isOpen,
  initialTab,
  uid,
  language,
  primaryCurrency,
  wallets,
  categories,
  onClose,
}: QuickLogModalProps) {
  const t = TRANSLATIONS[language];
  const isOnline = useOnlineStatus();
  const [activeTab, setActiveTab] = useState<QuickLogTab>(initialTab);
  const defaultWalletId = wallets[0]?.id || '';
  const todayIso = new Date().toISOString().slice(0, 10);

  const [draft, setDraft] = useState<ParsedDraft>({
    type: 'expense',
    amount: '',
    currency: primaryCurrency,
    category: categories.find((c) => c.type === 'expense')?.name || 'Food & Dining',
    merchant: '',
    note: '',
    date: todayIso,
    walletId: defaultWalletId,
    source: 'manual',
  });

  const [voiceText, setVoiceText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const [smsText, setSmsText] = useState('');
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [receiptBase64, setReceiptBase64] = useState<string>('');
  const [receiptMime, setReceiptMime] = useState<string>('image/jpeg');

  const [aiBusy, setAiBusy] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(initialTab);
    setShowReview(false);
    setError(null);
    setDraft((prev) => ({
      ...prev,
      currency: primaryCurrency,
      walletId: prev.walletId || wallets[0]?.id || '',
      date: new Date().toISOString().slice(0, 10),
    }));
  }, [initialTab, isOpen, primaryCurrency]);

  useEffect(() => {
    if (wallets.length > 0) {
      setDraft((prev) => (prev.walletId ? prev : { ...prev, walletId: wallets[0].id }));
    }
  }, [wallets]);

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    setSpeechSupported(Boolean(win.SpeechRecognition || win.webkitSpeechRecognition));
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  if (!isOpen) return null;

  const categoryNames = categories.map((c) => c.name);

  const toggleListening = () => {
    setError(null);
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechSupported(false);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = language === 'kn' ? 'kn-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
    rec.continuous = false;
    rec.interimResults = true;
    rec.onresult = (event) => {
      let full = '';
      for (let i = 0; i < event.results.length; i++) {
        full += event.results[i][0].transcript + ' ';
      }
      setVoiceText(full.trim());
    };
    rec.onerror = () => {
      setIsListening(false);
    };
    rec.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = rec;
    setIsListening(true);
    rec.start();
  };

  const handleParseText = async (mode: 'voice' | 'sms', rawText: string) => {
    if (!isOnline) {
      setError(t.offlineManualHint);
      return;
    }
    if (!rawText.trim()) {
      setError('Please enter or speak a transaction message first.');
      return;
    }
    setError(null);
    setAiBusy(true);
    try {
      const res = await fetch('/api/ai/parse-entry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: rawText.trim(),
          mode,
          language,
          defaultCurrency: primaryCurrency,
          categories: categoryNames,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to parse entry.');
      }
      const p = json.parsed || {};
      const parsedCurrency: CurrencyCode = CURRENCY_LIST.includes(p.currency)
        ? p.currency
        : primaryCurrency;

      setDraft({
        type: p.type === 'income' ? 'income' : 'expense',
        amount: p.amount ? String(p.amount) : '',
        currency: parsedCurrency,
        category: p.category || categoryNames[0] || 'Other',
        merchant: p.merchant || 'Merchant',
        note: p.note || '',
        date: /^\d{4}-\d{2}-\d{2}$/.test(p.date) ? p.date : todayIso,
        walletId: wallets.find((w) => w.currency === parsedCurrency)?.id || defaultWalletId,
        source: mode,
      });
      setShowReview(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to parse entry.');
    } finally {
      setAiBusy(false);
    }
  };

  const handleReceiptFile = (e: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please select a JPG, PNG, or WebP receipt image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Receipt image must be under 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      if (commaIdx > -1) {
        setReceiptPreview(result);
        setReceiptBase64(result.slice(commaIdx + 1));
        setReceiptMime(file.type);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleScanReceipt = async () => {
    if (!isOnline) {
      setError(t.offlineManualHint);
      return;
    }
    if (!receiptBase64) {
      setError('Please upload a receipt photo first.');
      return;
    }
    setError(null);
    setAiBusy(true);
    try {
      const res = await fetch('/api/ai/scan-receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: receiptBase64,
          mimeType: receiptMime,
          language,
          defaultCurrency: primaryCurrency,
          categories: categoryNames,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to scan receipt.');
      }
      const p = json.parsed || {};
      const parsedCurrency: CurrencyCode = CURRENCY_LIST.includes(p.currency)
        ? p.currency
        : primaryCurrency;

      setDraft({
        type: p.type === 'income' ? 'income' : 'expense',
        amount: p.amount ? String(p.amount) : '',
        currency: parsedCurrency,
        category: p.category || categoryNames[0] || 'Other',
        merchant: p.merchant || 'Receipt Merchant',
        note: p.note || '',
        date: /^\d{4}-\d{2}-\d{2}$/.test(p.date) ? p.date : todayIso,
        walletId: wallets.find((w) => w.currency === parsedCurrency)?.id || defaultWalletId,
        source: 'receipt',
      });
      setShowReview(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to scan receipt.');
    } finally {
      setAiBusy(false);
    }
  };

  const handleSaveTransaction = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const numAmount = Number(draft.amount);
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      setError('Please enter an amount greater than 0.');
      return;
    }
    if (!draft.merchant.trim()) {
      setError('Please enter a merchant or source name.');
      return;
    }
    if (!draft.walletId) {
      setError('Please select a wallet account.');
      return;
    }

    setSaving(true);
    try {
      await createTransaction({
        uid,
        primaryCurrency,
        wallets,
        type: draft.type,
        amount: numAmount,
        currency: draft.currency,
        category: draft.category,
        merchant: draft.merchant,
        note: draft.note,
        walletId: draft.walletId,
        source: activeTab === 'manual' ? 'manual' : draft.source,
        date: draft.date,
      });
      onClose();
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err);
      let friendly = raw;
      try {
        const parsed = JSON.parse(raw);
        if (parsed?.error) friendly = String(parsed.error);
      } catch {
        // ignore
      }
      setError(friendly || 'Failed to save transaction.');
    } finally {
      setSaving(false);
    }
  };

  const loadSampleVoice = () => {
    if (language === 'kn') {
      setVoiceText('ಇಂದು ಬೆಳಿಗ್ಗೆ ಮೆಟ್ರೋದಲ್ಲಿ 480 ರೂಪಾಯಿ ದಿನಸಿ ಖರ್ಚು ಮಾಡಿದೆ');
    } else if (language === 'hi') {
      setVoiceText('आज सुबह रिलायंस फ्रेश में किराने पर 480 रुपये खर्च किए');
    } else {
      setVoiceText('Spent 480 on groceries at Metro Cash & Carry today');
    }
  };

  const loadSampleSms = () => {
    setSmsText(
      'INR 649.00 debited from A/c XX4821 on 16-12-26 via UPI to Swiggy Instamart. Ref 6351908212. Avl Bal INR 42,150.00'
    );
  };

  const filteredCats = categories.filter((c) => c.type === draft.type);
  const catOptions = filteredCats.length > 0 ? filteredCats : categories;

  const tabs: Array<{ id: QuickLogTab; label: string; icon: typeof PenLine }> = [
    { id: 'manual', label: t.tabManual, icon: PenLine },
    { id: 'voice', label: t.tabVoice, icon: Mic },
    { id: 'sms', label: t.tabSms, icon: MessageSquareText },
    { id: 'receipt', label: t.tabReceipt, icon: Receipt },
  ];

  const renderTransactionForm = () => (
    <form onSubmit={handleSaveTransaction} className="space-y-4">
      {showReview && activeTab !== 'manual' && (
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2">
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>{t.reviewParsedEntry}</span>
        </div>
      )}

      {/* Type Segmented Toggle */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100">
        {(['expense', 'income'] as TransactionType[]).map((kind) => (
          <button
            key={kind}
            type="button"
            onClick={() =>
              setDraft((d) => ({
                ...d,
                type: kind,
                category:
                  categories.find((c) => c.type === kind)?.name ||
                  (kind === 'income' ? 'Salary' : 'Food & Dining'),
              }))
            }
            className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              draft.type === kind
                ? kind === 'expense'
                  ? 'bg-white text-rose-700 shadow-xs'
                  : 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {kind === 'expense' ? t.expense : t.income}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">{t.amount}</label>
          <input
            type="number"
            min="0.01"
            step="any"
            required
            value={draft.amount}
            onChange={(e) => setDraft((d) => ({ ...d, amount: e.target.value }))}
            placeholder="0.00"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-num text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">{t.currency}</label>
          <select
            value={draft.currency}
            onChange={(e) => setDraft((d) => ({ ...d, currency: e.target.value as CurrencyCode }))}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          >
            {CURRENCY_LIST.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">{t.merchantPayee}</label>
          <input
            type="text"
            required
            maxLength={80}
            value={draft.merchant}
            onChange={(e) => setDraft((d) => ({ ...d, merchant: e.target.value }))}
            placeholder="e.g. Swiggy, Metro"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">{t.category}</label>
          <select
            value={draft.category}
            onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          >
            {catOptions.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
            {!catOptions.some((c) => c.name === draft.category) && (
              <option value={draft.category}>{draft.category}</option>
            )}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">{t.walletAccount}</label>
          <select
            value={draft.walletId}
            onChange={(e) => setDraft((d) => ({ ...d, walletId: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          >
            {wallets.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} ({w.currency})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">{t.date}</label>
          <input
            type="date"
            required
            value={draft.date}
            onChange={(e) => setDraft((d) => ({ ...d, date: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-num text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">{t.noteOptional}</label>
        <input
          type="text"
          maxLength={240}
          value={draft.note}
          onChange={(e) => setDraft((d) => ({ ...d, note: e.target.value }))}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
        />
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
        >
          {t.cancel}
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          <span>{saving ? t.saving : showReview ? t.confirmAndSave : t.addTransaction}</span>
        </button>
      </div>
    </form>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quicklog-title"
    >
      <div className="glass-card rounded-3xl max-w-xl w-full p-6 sm:p-7 bg-white/95 shadow-2xl my-auto">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 id="quicklog-title" className="text-lg font-bold text-slate-900">
            {t.quickLogToolsTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
            aria-label={t.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-4 gap-1.5 p-1 rounded-2xl bg-slate-100 mb-5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setShowReview(false);
                  setError(null);
                }}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {!isOnline && activeTab !== 'manual' && !showReview && (
          <div className="mb-4 rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs font-medium text-amber-900">
            {t.offlineManualHint}
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs text-rose-800">
            {error}
          </div>
        )}

        {activeTab === 'manual' && renderTransactionForm()}

        {activeTab === 'voice' && !showReview && (
          <div className="space-y-4">
            <p className="text-xs text-slate-600">{t.voicePromptHint}</p>

            {!speechSupported && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2">
                {t.voiceNotSupported}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              {speechSupported && (
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    isListening
                      ? 'bg-rose-600 text-white hover:bg-rose-700'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  <span>{isListening ? t.stopListening : t.startListening}</span>
                </button>
              )}

              <button
                type="button"
                onClick={loadSampleVoice}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {t.trySamplePrompt}
              </button>
            </div>

            {isListening && (
              <div className="text-xs font-medium text-emerald-700">{t.listeningNow}</div>
            )}

            <textarea
              rows={3}
              value={voiceText}
              onChange={(e) => setVoiceText(e.target.value)}
              placeholder={t.voicePromptHint}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={aiBusy}
                onClick={() => handleParseText('voice', voiceText)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
              >
                {aiBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{aiBusy ? t.parsing : t.parseWithAi}</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'sms' && !showReview && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-700">{t.smsPasteLabel}</label>
              <button
                type="button"
                onClick={loadSampleSms}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
              >
                {t.trySampleSms}
              </button>
            </div>

            <textarea
              rows={4}
              value={smsText}
              onChange={(e) => setSmsText(e.target.value)}
              placeholder={t.smsPastePlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />

            <div className="flex justify-end">
              <button
                type="button"
                disabled={aiBusy}
                onClick={() => handleParseText('sms', smsText)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
              >
                {aiBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquareText className="w-4 h-4" />}
                <span>{aiBusy ? t.parsing : t.parseSms}</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'receipt' && !showReview && (
          <div className="space-y-4">
            <label className="block border-2 border-dashed border-emerald-200 hover:border-emerald-400 rounded-2xl p-6 text-center cursor-pointer bg-emerald-50/30 transition-colors">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleReceiptFile}
                className="sr-only"
              />
              {receiptPreview ? (
                <img
                  src={receiptPreview}
                  alt="Receipt preview"
                  className="max-h-52 mx-auto rounded-xl object-contain"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-slate-600">
                  <Upload className="w-8 h-8 text-emerald-600" />
                  <span className="text-sm font-semibold text-slate-900">{t.uploadReceiptLabel}</span>
                  <span className="text-xs text-slate-500">{t.uploadReceiptHint}</span>
                </div>
              )}
            </label>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={aiBusy || !receiptBase64}
                onClick={handleScanReceipt}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
              >
                {aiBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Receipt className="w-4 h-4" />}
                <span>{aiBusy ? t.scanning : t.scanReceipt}</span>
              </button>
            </div>
          </div>
        )}

        {activeTab !== 'manual' && showReview && renderTransactionForm()}
      </div>
    </div>
  );
}
