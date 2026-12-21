import { useState, type FormEvent } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Loader2,
  Plus,
  Send,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import type {
  CurrencyCode,
  SavingsGoal,
  TutorMessage,
  UserProfile,
  Wallet,
} from '../types';
import { CURRENCY_LIST, formatMoney } from '../utils/currency';
import { TRANSLATIONS } from '../i18n/translations';
import { LITERACY_LESSONS } from '../i18n/lessons';
import {
  addSavingsGoal,
  clearTutorMessages,
  contributeToGoal,
  markLessonCompleted,
  removeSavingsGoal,
  saveTutorMessage,
} from '../services/firestoreService';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface GoalsLiteracyViewProps {
  profile: UserProfile;
  wallets: Wallet[];
  goals: SavingsGoal[];
  tutorMessages: TutorMessage[];
  monthSpent: number;
  totalNetBalance: number;
}

export function GoalsLiteracyView({
  profile,
  wallets,
  goals,
  tutorMessages,
  monthSpent,
  totalNetBalance,
}: GoalsLiteracyViewProps) {
  const t = TRANSLATIONS[profile.language];
  const isOnline = useOnlineStatus();

  // Goal creation
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('50000');
  const [goalCurrency, setGoalCurrency] = useState<CurrencyCode>(profile.primaryCurrency);
  const [goalDate, setGoalDate] = useState('2027-06-30');
  const [goalCat, setGoalCat] = useState('Emergency Fund');
  const [goalSaving, setGoalSaving] = useState(false);

  // Contribution modal/inline state
  const [contributingGoalId, setContributingGoalId] = useState<string | null>(null);
  const [contribAmount, setContribAmount] = useState('2000');
  const [contribWalletId, setContribWalletId] = useState<string>(wallets[0]?.id || '');
  const [deductWallet, setDeductWallet] = useState(wallets.length > 0);
  const [goalError, setGoalError] = useState<string | null>(null);

  // Literacy Lesson state
  const [activeLessonId, setActiveLessonId] = useState<string>(LITERACY_LESSONS[0].id);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  // AI Tutor state
  const [tutorInput, setTutorInput] = useState('');
  const [tutorBusy, setTutorBusy] = useState(false);
  const [tutorError, setTutorError] = useState<string | null>(null);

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

  const handleCreateGoal = async (e: FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    setGoalError(null);
    setGoalSaving(true);
    try {
      await addSavingsGoal(profile.uid, {
        title: goalTitle,
        targetAmount: Number(goalTarget) || 1000,
        currency: goalCurrency,
        targetDate: goalDate,
        category: goalCat,
      });
      setGoalTitle('');
      setShowGoalForm(false);
    } catch (err) {
      setGoalError(extractErr(err, 'Unable to create savings goal.'));
    } finally {
      setGoalSaving(false);
    }
  };

  const handleContribute = async (goal: SavingsGoal) => {
    const amt = Number(contribAmount);
    if (!Number.isFinite(amt) || amt <= 0) return;
    setGoalError(null);
    const wallet =
      deductWallet && wallets.length > 0
        ? wallets.find((w) => w.id === contribWalletId) || wallets[0]
        : undefined;
    try {
      await contributeToGoal({
        uid: profile.uid,
        goal,
        amount: amt,
        wallet,
      });
      setContributingGoalId(null);
    } catch (err) {
      setGoalError(extractErr(err, 'Unable to add contribution.'));
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    setGoalError(null);
    try {
      await removeSavingsGoal(profile.uid, goalId);
    } catch (err) {
      setGoalError(extractErr(err, 'Unable to delete goal.'));
    }
  };

  const handleCompleteLesson = async (lessonId: string) => {
    setGoalError(null);
    try {
      await markLessonCompleted(profile.uid, profile.completedLessons, lessonId);
    } catch (err) {
      setGoalError(extractErr(err, 'Unable to save lesson progress.'));
    }
  };

  const handleClearTutor = async () => {
    setTutorError(null);
    try {
      await clearTutorMessages(profile.uid, tutorMessages.map((m) => m.id));
    } catch (err) {
      setTutorError(extractErr(err, 'Unable to clear chat history.'));
    }
  };

  const handleAskTutor = async (questionText?: string) => {
    if (!isOnline) {
      setTutorError(t.offlineAiUnavailable);
      return;
    }
    const text = (questionText ?? tutorInput).trim();
    if (!text || tutorBusy) return;
    setTutorError(null);
    if (!questionText) setTutorInput('');
    setTutorBusy(true);

    try {
      await saveTutorMessage(profile.uid, 'user', text, profile.language);
      const res = await fetch('/api/ai/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          language: profile.language,
          history: tutorMessages.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          financialContext: {
            currency: profile.primaryCurrency,
            monthlyIncome: profile.monthlyIncome,
            monthlyBudget: profile.monthlyBudget,
            totalSpent: monthSpent,
            totalBalance: totalNetBalance,
            goalsCount: goals.length,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Tutor request failed.');
      await saveTutorMessage(profile.uid, 'assistant', json.reply || '...', profile.language);
    } catch (err) {
      setTutorError(err instanceof Error ? err.message : 'Unable to reach AI Tutor.');
    } finally {
      setTutorBusy(false);
    }
  };

  const activeLesson = LITERACY_LESSONS.find((l) => l.id === activeLessonId) || LITERACY_LESSONS[0];
  const lessonBody = activeLesson.content[profile.language];
  const isLessonDone = profile.completedLessons.includes(activeLesson.id);
  const pickedOption = selectedAnswers[activeLesson.id];

  const starterQuestions =
    profile.language === 'kn'
      ? [
          'ನನ್ನ ತಿಂಗಳ ಬಜೆಟ್‌ನಿಂದ 20% ಉಳಿಸುವುದು ಹೇಗೆ?',
          'ತುರ್ತು ನಿಧಿ ಎಷ್ಟು ಇರಬೇಕು?',
        ]
      : profile.language === 'hi'
        ? [
            'मैं अपने मासिक बजट से 20% कैसे बचाऊँ?',
            'इमरजेंसी फंड कितना बड़ा होना चाहिए?',
          ]
        : [
            'How can I save 20% from my monthly budget?',
            'How big should my emergency fund be?',
          ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t.goalsLiteracyTitle}</h1>
        <p className="text-sm text-slate-600 mt-1">{t.goalsLiteracySubtitle}</p>
      </div>

      {/* Section 1: Savings Goals */}
      <section className="glass-card rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-700" />
            <h2 className="text-lg font-bold text-slate-900">{t.savingsGoals}</h2>
          </div>
          <button
            type="button"
            onClick={() => setShowGoalForm((s) => !s)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.newGoal}</span>
          </button>
        </div>

        {goalError && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs text-rose-800">
            {goalError}
          </div>
        )}

        {showGoalForm && (
          <form
            onSubmit={handleCreateGoal}
            className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/70 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">{t.goalTitle}</label>
              <input
                type="text"
                required
                maxLength={80}
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="e.g. Emergency Cushion"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">{t.targetAmount}</label>
              <input
                type="number"
                min={1}
                required
                value={goalTarget}
                onChange={(e) => setGoalTarget(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-num"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">{t.currency}</label>
              <select
                value={goalCurrency}
                onChange={(e) => setGoalCurrency(e.target.value as CurrencyCode)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              >
                {CURRENCY_LIST.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">{t.targetDate}</label>
              <input
                type="date"
                value={goalDate}
                onChange={(e) => setGoalDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-num"
              />
            </div>
            <button
              type="submit"
              disabled={goalSaving}
              className="py-2.5 px-4 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
            >
              {goalSaving ? t.saving : t.save}
            </button>
          </form>
        )}

        {goals.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-slate-500 mb-3">{t.noGoalsYet}</p>
            <button
              type="button"
              onClick={() => setShowGoalForm(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.createFirstGoal}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {goals.map((goal) => {
              const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
              const isContributing = contributingGoalId === goal.id;
              return (
                <div
                  key={goal.id}
                  className="p-4 rounded-2xl bg-white/80 border border-slate-200/70 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{goal.title}</h3>
                        <p className="text-xs text-slate-500 mt-0.5 font-num">
                          {goal.targetDate} · {pct}%
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteGoal(goal.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        aria-label={t.delete}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="mt-3 text-xs font-num text-slate-700">
                      <span className="font-bold text-slate-900">
                        {formatMoney(goal.currentAmount, goal.currency)}
                      </span>{' '}
                      / {formatMoney(goal.targetAmount, goal.currency)}
                    </div>

                    <div className="h-2 w-full rounded-full bg-slate-200/70 overflow-hidden mt-2">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {isContributing ? (
                    <div className="pt-2 border-t border-slate-200/60 space-y-2">
                      <input
                        type="number"
                        min={1}
                        value={contribAmount}
                        onChange={(e) => setContribAmount(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-num"
                      />
                      {wallets.length > 0 && (
                        <label className="flex items-center gap-2 text-xs text-slate-600">
                          <input
                            type="checkbox"
                            checked={deductWallet}
                            onChange={(e) => setDeductWallet(e.target.checked)}
                          />
                          <span>{t.deductFromWallet}</span>
                        </label>
                      )}
                      {deductWallet && wallets.length > 0 && (
                        <select
                          value={contribWalletId}
                          onChange={(e) => setContribWalletId(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                        >
                          {wallets.map((w) => (
                            <option key={w.id} value={w.id}>
                              {w.name} ({w.currency})
                            </option>
                          ))}
                        </select>
                      )}
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleContribute(goal)}
                          className="flex-1 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          {t.save}
                        </button>
                        <button
                          type="button"
                          onClick={() => setContributingGoalId(null)}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium cursor-pointer"
                        >
                          {t.cancel}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setContributingGoalId(goal.id);
                        setContribWalletId(wallets[0]?.id || '');
                      }}
                      className="w-full py-2 rounded-xl bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      + {t.contribute}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 2: Financial Literacy Lessons + AI Financial Tutor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Literacy Modules */}
        <section className="lg:col-span-6 glass-card rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-sky-700" />
                <h2 className="text-lg font-bold text-slate-900">{t.literacyLessons}</h2>
              </div>
              <span className="text-xs font-semibold text-emerald-700 font-num">
                {profile.completedLessons.length}/{LITERACY_LESSONS.length} {t.lessonsCompleted}
              </span>
            </div>

            {/* Lesson Selector List */}
            <div className="flex flex-wrap gap-1.5 mb-5">
              {LITERACY_LESSONS.map((lesson, idx) => {
                const done = profile.completedLessons.includes(lesson.id);
                const active = lesson.id === activeLesson.id;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => setActiveLessonId(lesson.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                      active
                        ? 'bg-emerald-600 text-white'
                        : done
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-white/80 text-slate-700 border border-slate-200 hover:bg-white'
                    }`}
                  >
                    <span>0{idx + 1}. {lesson.content[profile.language].title.split(' ').slice(0, 2).join(' ')}</span>
                    {done && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {/* Active Lesson Content */}
            <div className="space-y-4">
              <div>
                <div className="text-xs text-slate-500 mb-1">
                  {activeLesson.topic} · {lessonBody.duration}
                </div>
                <h3 className="text-base font-bold text-slate-900">{lessonBody.title}</h3>
                <p className="text-sm text-slate-600 mt-1">{lessonBody.summary}</p>
              </div>

              <ul className="space-y-2 border-t border-b border-slate-200/70 py-3.5 text-xs text-slate-700 leading-relaxed">
                {lessonBody.takeaways.map((point, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-num font-bold text-emerald-700">0{i + 1}.</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              {/* Quick Check Quiz */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-900">{t.quickCheck}</div>
                <p className="text-xs text-slate-700">{lessonBody.question}</p>
                <div className="space-y-1.5">
                  {lessonBody.options.map((opt, idx) => {
                    const selected = pickedOption === idx;
                    const isCorrect = idx === lessonBody.correctIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setSelectedAnswers((prev) => ({ ...prev, [activeLesson.id]: idx }))
                        }
                        className={`w-full text-left px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                          selected
                            ? isCorrect
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                              : 'bg-rose-50 border-rose-300 text-rose-900'
                            : 'bg-white/80 border-slate-200 text-slate-700 hover:bg-white'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {pickedOption !== undefined && (
                  <p
                    className={`text-xs font-medium pt-1 ${
                      pickedOption === lessonBody.correctIndex ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {pickedOption === lessonBody.correctIndex
                      ? `${t.correctAnswer} ${lessonBody.explanation}`
                      : t.tryAgain}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-200/70 flex justify-end">
            <button
              type="button"
              disabled={isLessonDone}
              onClick={() => handleCompleteLesson(activeLesson.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                isLessonDone
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isLessonDone ? t.completed : t.markCompleted}</span>
            </button>
          </div>
        </section>

        {/* AI Financial Tutor */}
        <section className="lg:col-span-6 glass-card rounded-3xl p-6 flex flex-col justify-between min-h-[480px]">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-700" />
                <h2 className="text-lg font-bold text-slate-900">{t.aiTutorTitle}</h2>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">{t.aiTutorSubtitle}</p>
            </div>
            {tutorMessages.length > 0 && (
              <button
                type="button"
                onClick={handleClearTutor}
                className="text-xs font-medium text-slate-500 hover:text-rose-600 cursor-pointer whitespace-nowrap"
              >
                {t.clearChat}
              </button>
            )}
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto max-h-[340px] space-y-3 py-3 pr-1">
            {tutorMessages.length === 0 ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200/60 text-xs text-slate-800 leading-relaxed">
                  {t.tutorWelcome}
                </div>
                <div className="flex flex-wrap gap-2">
                  {starterQuestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleAskTutor(q)}
                      className="text-left px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-emerald-800 hover:bg-emerald-50 transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              tutorMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white border border-slate-200/80 text-slate-800'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))
            )}
            {tutorBusy && (
              <div className="flex items-center gap-2 text-xs text-emerald-700">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t.parsing}</span>
              </div>
            )}
          </div>

          {!isOnline && (
            <div className="mb-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
              {t.offlineAiUnavailable}
            </div>
          )}

          {tutorError && (
            <div className="mb-2 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800">
              {tutorError}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAskTutor();
            }}
            className="flex items-center gap-2 pt-3 border-t border-slate-200/70"
          >
            <input
              type="text"
              value={tutorInput}
              onChange={(e) => setTutorInput(e.target.value)}
              placeholder={t.askTutorPlaceholder}
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
            <button
              type="submit"
              disabled={tutorBusy || !tutorInput.trim() || !isOnline}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{t.send}</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
