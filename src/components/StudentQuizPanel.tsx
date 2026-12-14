import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  GraduationCap,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import { ARRT_PASSING_PERCENT, QUIZ_CATEGORIES } from '../data/arrtQuizQuestions';
import {
  DemoUser,
  QuizAttempt,
  QuizAttemptAnswer,
  QuizCategory,
  QuizDomainScore,
  QuizQuestion,
} from '../types';

interface StudentQuizPanelProps {
  currentUser: DemoUser;
  cohort?: string;
  questions: QuizQuestion[];
  attempts: QuizAttempt[];
  onCompleteAttempt: (attempt: QuizAttempt) => void;
  compact?: boolean;
}

type QuizScreen = 'lobby' | 'taking' | 'results';

interface SessionQuestion {
  question: QuizQuestion;
  shuffledOptions: string[];
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export const StudentQuizPanel: React.FC<StudentQuizPanelProps> = ({
  currentUser,
  cohort,
  questions,
  attempts,
  onCompleteAttempt,
  compact = false,
}) => {
  const activeQuestions = useMemo(() => questions.filter((q) => q.active !== false), [questions]);

  const studentAttempts = useMemo(
    () =>
      attempts
        .filter((a) => a.studentId === currentUser.id || a.studentName === currentUser.name)
        .sort((a, b) => b.completedAt.localeCompare(a.completedAt)),
    [attempts, currentUser.id, currentUser.name]
  );

  // Lobby configuration
  const [screen, setScreen] = useState<QuizScreen>('lobby');
  const [selectedCategory, setSelectedCategory] = useState<'All' | QuizCategory>('All');
  const [selectedLength, setSelectedLength] = useState<number>(20);
  const [selectedMode, setSelectedMode] = useState<'Practice' | 'Mock Exam'>('Practice');
  const [missedOnly, setMissedOnly] = useState(false);

  // Active quiz session state
  const [sessionQuestions, setSessionQuestions] = useState<SessionQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [latestResult, setLatestResult] = useState<QuizAttempt | null>(null);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'missed'>('all');
  const [viewingHistoryAttempt, setViewingHistoryAttempt] = useState<QuizAttempt | null>(null);

  // Live timer during quiz
  useEffect(() => {
    if (screen !== 'taking') return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [screen]);

  const previouslyMissedIds = useMemo(() => {
    const missed = new Set<string>();
    const latestStatus = new Map<string, boolean>();
    // Walk oldest -> newest so if a student later answered correctly, it's cleared
    [...studentAttempts].reverse().forEach((att) => {
      att.answers.forEach((ans) => {
        latestStatus.set(ans.questionId, ans.isCorrect);
      });
    });
    latestStatus.forEach((isCorrect, qId) => {
      if (!isCorrect) missed.add(qId);
    });
    return missed;
  }, [studentAttempts]);

  const eligibleQuestions = useMemo(() => {
    return activeQuestions.filter((q) => {
      if (selectedCategory !== 'All' && q.category !== selectedCategory) return false;
      if (missedOnly && !previouslyMissedIds.has(q.id)) return false;
      return true;
    });
  }, [activeQuestions, selectedCategory, missedOnly, previouslyMissedIds]);

  // Student aggregate domain mastery
  const domainMastery = useMemo(() => {
    const totals: Record<QuizCategory, { correct: number; total: number }> = {
      'Patient Care': { correct: 0, total: 0 },
      Safety: { correct: 0, total: 0 },
      'Image Production': { correct: 0, total: 0 },
      Procedures: { correct: 0, total: 0 },
    };
    studentAttempts.forEach((att) => {
      att.domainBreakdown.forEach((d) => {
        if (totals[d.category]) {
          totals[d.category].correct += d.correct;
          totals[d.category].total += d.total;
        }
      });
    });
    return QUIZ_CATEGORIES.map((category) => {
      const { correct, total } = totals[category];
      const availableCount = activeQuestions.filter((q) => q.category === category).length;
      return {
        category,
        correct,
        total,
        availableCount,
        percentage: total > 0 ? Math.round((correct / total) * 100) : null,
      };
    });
  }, [studentAttempts, activeQuestions]);

  const avgScore = useMemo(() => {
    if (studentAttempts.length === 0) return null;
    const sum = studentAttempts.reduce((acc, a) => acc + a.scorePercent, 0);
    return Math.round(sum / studentAttempts.length);
  }, [studentAttempts]);

  const bestScore = useMemo(() => {
    if (studentAttempts.length === 0) return null;
    return Math.round(Math.max(...studentAttempts.map((a) => a.scorePercent)));
  }, [studentAttempts]);

  const startQuiz = () => {
    if (eligibleQuestions.length === 0) return;
    const count = selectedLength === 0 ? eligibleQuestions.length : Math.min(selectedLength, eligibleQuestions.length);
    const picked = shuffleArray(eligibleQuestions).slice(0, count);
    const prepared: SessionQuestion[] = picked.map((q) => ({
      question: q,
      shuffledOptions: shuffleArray(q.options),
    }));
    setSessionQuestions(prepared);
    setCurrentIdx(0);
    setSelectedAnswers({});
    setFlaggedIds({});
    setElapsedSeconds(0);
    setLatestResult(null);
    setViewingHistoryAttempt(null);
    setReviewFilter('all');
    setScreen('taking');
  };

  const handleSelectOption = (questionId: string, option: string) => {
    if (selectedMode === 'Practice' && selectedAnswers[questionId]) {
      // In instant-feedback practice mode, lock first choice for honest scoring
      return;
    }
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const handleSubmitQuiz = () => {
    const answers: QuizAttemptAnswer[] = sessionQuestions.map(({ question }) => {
      const chosen = selectedAnswers[question.id] || '';
      return {
        questionId: question.id,
        category: question.category,
        selectedAnswer: chosen,
        correctAnswer: question.correctAnswer,
        isCorrect: chosen === question.correctAnswer,
      };
    });

    const correctCount = answers.filter((a) => a.isCorrect).length;
    const totalQuestions = answers.length;
    const scorePercent = totalQuestions > 0 ? Number(((correctCount / totalQuestions) * 100).toFixed(1)) : 0;

    const domainMap = new Map<QuizCategory, { correct: number; total: number }>();
    answers.forEach((ans) => {
      const entry = domainMap.get(ans.category) || { correct: 0, total: 0 };
      entry.total += 1;
      if (ans.isCorrect) entry.correct += 1;
      domainMap.set(ans.category, entry);
    });

    const domainBreakdown: QuizDomainScore[] = QUIZ_CATEGORIES.filter((c) => domainMap.has(c)).map((cat) => {
      const stats = domainMap.get(cat)!;
      return {
        category: cat,
        correct: stats.correct,
        total: stats.total,
        percentage: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
      };
    });

    const attemptMode: QuizAttempt['mode'] =
      selectedMode === 'Mock Exam'
        ? 'Mock Exam'
        : selectedCategory !== 'All'
        ? 'Domain Focus'
        : 'Practice';

    const newAttempt: QuizAttempt = {
      id: `QZ-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      studentId: currentUser.id,
      studentName: currentUser.name,
      cohort: cohort || 'Class of 2026',
      mode: attemptMode,
      categoryFilter: selectedCategory,
      totalQuestions,
      correctCount,
      scorePercent,
      passed: scorePercent >= ARRT_PASSING_PERCENT,
      durationSeconds: elapsedSeconds,
      domainBreakdown,
      answers,
      completedAt: new Date().toISOString(),
    };

    onCompleteAttempt(newAttempt);
    setLatestResult(newAttempt);
    setScreen('results');
  };

  const questionById = useMemo(() => {
    const map = new Map<string, QuizQuestion>();
    questions.forEach((q) => map.set(q.id, q));
    return map;
  }, [questions]);

  // ============================================================================
  // RENDER: ACTIVE QUIZ SESSION
  // ============================================================================
  if (screen === 'taking' && sessionQuestions.length > 0) {
    const activeItem = sessionQuestions[currentIdx];
    const q = activeItem.question;
    const chosen = selectedAnswers[q.id];
    const answeredCount = Object.keys(selectedAnswers).length;
    const showInstantFeedback = selectedMode === 'Practice' && Boolean(chosen);
    const isFlagged = Boolean(flaggedIds[q.id]);

    return (
      <div className="space-y-4">
        {/* Top Session Header */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/25 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300">
                {q.category}
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {q.subcategory}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-[#041434] text-xs font-mono font-bold text-slate-700 dark:text-slate-200">
                <Clock className="w-3.5 h-3.5 text-sky-500" />
                {formatDuration(elapsedSeconds)}
              </span>
              <button
                type="button"
                onClick={() => setFlaggedIds((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold border inline-flex items-center gap-1 cursor-pointer transition ${
                  isFlagged
                    ? 'bg-amber-100 dark:bg-amber-500/20 border-amber-400 text-amber-800 dark:text-amber-300'
                    : 'bg-white dark:bg-[#041434] border-slate-200 dark:border-sky-500/25 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                {isFlagged ? 'Flagged' : 'Flag'}
              </button>
              <button
                type="button"
                onClick={() => setScreen('lobby')}
                className="px-2.5 py-1 rounded-xl text-xs font-bold border border-slate-200 dark:border-sky-500/25 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-sky-500/10 cursor-pointer"
              >
                Exit
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
              <span>
                Question {currentIdx + 1} of {sessionQuestions.length}
              </span>
              <span>
                {answeredCount} / {sessionQuestions.length} Answered · {selectedMode}
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-[#041434] overflow-hidden">
              <div
                className="h-full bg-sky-500 transition-all"
                style={{ width: `${Math.round(((currentIdx + 1) / sessionQuestions.length) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Question Card */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/25 shadow-sm space-y-5">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
            {q.question}
          </h3>

          <div className="space-y-2.5">
            {activeItem.shuffledOptions.map((opt, optIdx) => {
              const letter = String.fromCharCode(65 + optIdx);
              const isSelected = chosen === opt;
              const isCorrectOption = opt === q.correctAnswer;

              let cardClasses =
                'border-slate-200 dark:border-sky-500/25 bg-slate-50/70 dark:bg-[#041434]/80 hover:border-sky-400 text-slate-800 dark:text-slate-100';
              if (showInstantFeedback) {
                if (isCorrectOption) {
                  cardClasses =
                    'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-950 dark:text-emerald-100';
                } else if (isSelected && !isCorrectOption) {
                  cardClasses = 'border-rose-500 bg-rose-50 dark:bg-rose-500/15 text-rose-950 dark:text-rose-100';
                }
              } else if (isSelected) {
                cardClasses = 'border-sky-500 bg-sky-50 dark:bg-sky-500/20 text-sky-950 dark:text-white ring-1 ring-sky-500';
              }

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelectOption(q.id, opt)}
                  className={`w-full min-h-[52px] p-3.5 rounded-xl border text-left flex items-start gap-3 transition cursor-pointer ${cardClasses}`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 mt-0.5 ${
                      showInstantFeedback && isCorrectOption
                        ? 'bg-emerald-600 text-white'
                        : showInstantFeedback && isSelected && !isCorrectOption
                        ? 'bg-rose-600 text-white'
                        : isSelected
                        ? 'bg-sky-600 text-white'
                        : 'bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-700 dark:text-sky-200'
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="text-sm font-medium leading-snug flex-1">{opt}</span>
                  {showInstantFeedback && isCorrectOption && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  )}
                  {showInstantFeedback && isSelected && !isCorrectOption && (
                    <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {showInstantFeedback && (
            <div
              className={`p-4 rounded-xl border text-sm leading-relaxed ${
                chosen === q.correctAnswer
                  ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-500/40 text-emerald-900 dark:text-emerald-100'
                  : 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-300 dark:border-amber-500/40 text-amber-950 dark:text-amber-100'
              }`}
            >
              <div className="font-extrabold mb-1 flex items-center gap-1.5">
                {chosen === q.correctAnswer ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    Correct — Clinical Rationale
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                    Review — Clinical Rationale
                  </>
                )}
              </div>
              <p>{q.explanation}</p>
            </div>
          )}
        </div>

        {/* Navigation & Submit Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className="min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#071c46] text-slate-700 dark:text-slate-200 text-sm font-bold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>

          <div className="flex items-center gap-2">
            {currentIdx < sessionQuestions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.min(sessionQuestions.length - 1, i + 1))}
                className="min-h-[48px] px-5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                Next Question
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : null}

            <button
              type="button"
              onClick={handleSubmitQuiz}
              className="min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              Submit Quiz ({answeredCount}/{sessionQuestions.length})
            </button>
          </div>
        </div>

        {/* Compact Question Jump Strip */}
        {!compact && sessionQuestions.length <= 50 && (
          <div className="p-3.5 rounded-2xl bg-white dark:bg-[#071c46]/80 border border-slate-200 dark:border-sky-500/20">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Question Navigator
            </div>
            <div className="flex flex-wrap gap-1.5">
              {sessionQuestions.map((item, idx) => {
                const ans = selectedAnswers[item.question.id];
                const isCurrent = idx === currentIdx;
                const flag = flaggedIds[item.question.id];
                return (
                  <button
                    key={item.question.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`w-8 h-8 rounded-lg text-xs font-bold border transition cursor-pointer relative ${
                      isCurrent
                        ? 'bg-sky-600 text-white border-sky-600'
                        : ans
                        ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-400/60'
                        : 'bg-slate-50 dark:bg-[#041434] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-sky-500/25'
                    }`}
                  >
                    {idx + 1}
                    {flag && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border border-white dark:border-[#071c46]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ============================================================================
  // RENDER: QUIZ RESULTS OR PAST ATTEMPT DETAIL
  // ============================================================================
  const activeResult = screen === 'results' ? latestResult : viewingHistoryAttempt;
  if (activeResult) {
    const displayedAnswers =
      reviewFilter === 'missed'
        ? activeResult.answers.filter((a) => !a.isCorrect)
        : activeResult.answers;

    return (
      <div className="space-y-4">
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/25 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300 mb-1.5">
                {activeResult.mode} · {activeResult.categoryFilter}
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Quiz Results — {activeResult.scorePercent}%
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {activeResult.correctCount} of {activeResult.totalQuestions} correct · Duration{' '}
                {formatDuration(activeResult.durationSeconds)} · Completed{' '}
                {new Date(activeResult.completedAt).toLocaleString()}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`px-3.5 py-1.5 rounded-xl text-sm font-extrabold border ${
                  activeResult.passed
                    ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-400/50'
                    : 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-400/50'
                }`}
              >
                {activeResult.passed
                  ? `ARRT Benchmark Met (≥ ${ARRT_PASSING_PERCENT}%)`
                  : `Below Benchmark (< ${ARRT_PASSING_PERCENT}%)`}
              </span>
              <button
                type="button"
                onClick={() => {
                  setViewingHistoryAttempt(null);
                  setScreen('lobby');
                }}
                className="min-h-[44px] px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                New Quiz
              </button>
            </div>
          </div>

          {/* Domain Score Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {activeResult.domainBreakdown.map((d) => (
              <div
                key={d.category}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 space-y-2"
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-700 dark:text-slate-200">{d.category}</span>
                  <span
                    className={
                      d.percentage >= ARRT_PASSING_PERCENT
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-amber-600 dark:text-amber-400'
                    }
                  >
                    {d.percentage}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full ${
                      d.percentage >= ARRT_PASSING_PERCENT ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${d.percentage}%` }}
                  />
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {d.correct} / {d.total} correct
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Question-by-Question Review */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/25 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Answer Review &amp; Rationales
            </h4>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setReviewFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  reviewFilter === 'all'
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-[#041434] text-slate-600 dark:text-slate-300'
                }`}
              >
                All ({activeResult.answers.length})
              </button>
              <button
                type="button"
                onClick={() => setReviewFilter('missed')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  reviewFilter === 'missed'
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-100 dark:bg-[#041434] text-slate-600 dark:text-slate-300'
                }`}
              >
                Missed ({activeResult.answers.filter((a) => !a.isCorrect).length})
              </button>
            </div>
          </div>

          {displayedAnswers.length === 0 ? (
            <div className="p-6 text-center rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 text-sm font-bold">
              Perfect score — zero missed questions!
            </div>
          ) : (
            <div className="space-y-3">
              {displayedAnswers.map((ans, idx) => {
                const q = questionById.get(ans.questionId);
                return (
                  <div
                    key={`${ans.questionId}-${idx}`}
                    className={`p-4 rounded-xl border space-y-2 ${
                      ans.isCorrect
                        ? 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/40 dark:bg-emerald-950/15'
                        : 'border-rose-200 dark:border-rose-500/30 bg-rose-50/40 dark:bg-rose-950/15'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs font-extrabold text-sky-700 dark:text-sky-300">
                        {ans.category} {q?.subcategory ? `· ${q.subcategory}` : ''}
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          ans.isCorrect
                            ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {ans.isCorrect ? 'Correct' : 'Missed'}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {q?.question || ans.questionId}
                    </p>
                    <div className="text-xs space-y-1">
                      <div>
                        <span className="font-bold text-slate-500 dark:text-slate-400">Your Answer: </span>
                        <span
                          className={
                            ans.isCorrect
                              ? 'font-bold text-emerald-700 dark:text-emerald-300'
                              : 'font-bold text-rose-700 dark:text-rose-300'
                          }
                        >
                          {ans.selectedAnswer || '(Unanswered)'}
                        </span>
                      </div>
                      {!ans.isCorrect && (
                        <div>
                          <span className="font-bold text-slate-500 dark:text-slate-400">
                            Correct Answer:{' '}
                          </span>
                          <span className="font-bold text-emerald-700 dark:text-emerald-300">
                            {ans.correctAnswer}
                          </span>
                        </div>
                      )}
                    </div>
                    {q?.explanation && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200/70 dark:border-sky-500/15 leading-relaxed">
                        <span className="font-bold">Rationale: </span>
                        {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // RENDER: QUIZ LOBBY & PERSONAL HISTORY
  // ============================================================================
  return (
    <div className="space-y-5">
      {/* Hero & Stats */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/25 shadow-sm space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300 text-xs font-extrabold mb-1.5">
              <GraduationCap className="w-3.5 h-3.5" />
              ARRT Radiography Registry Prep
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Board Exam Practice &amp; Mock Quizzes
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              {activeQuestions.length} active questions across all 4 official ARRT domains. Scores automatically sync to your program readiness record.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 shrink-0">
            <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 text-center">
              <div className="text-lg font-extrabold text-slate-900 dark:text-white">
                {studentAttempts.length}
              </div>
              <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                Attempts
              </div>
            </div>
            <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 text-center">
              <div className="text-lg font-extrabold text-sky-600 dark:text-sky-400">
                {avgScore !== null ? `${avgScore}%` : '—'}
              </div>
              <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                Average
              </div>
            </div>
            <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 text-center">
              <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                {bestScore !== null ? `${bestScore}%` : '—'}
              </div>
              <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                Best
              </div>
            </div>
          </div>
        </div>

        {/* Domain Mastery Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {domainMastery.map((d) => (
            <button
              key={d.category}
              type="button"
              onClick={() =>
                setSelectedCategory((prev) => (prev === d.category ? 'All' : d.category))
              }
              className={`p-3.5 rounded-xl border text-left transition cursor-pointer space-y-2 ${
                selectedCategory === d.category
                  ? 'bg-sky-50 dark:bg-sky-500/20 border-sky-500 ring-1 ring-sky-500'
                  : 'bg-slate-50/80 dark:bg-[#041434]/80 border-slate-200 dark:border-sky-500/20 hover:border-sky-400'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                  {d.category}
                </span>
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {d.availableCount} Qs
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full ${
                    d.percentage === null
                      ? 'bg-slate-300 dark:bg-slate-700'
                      : d.percentage >= ARRT_PASSING_PERCENT
                      ? 'bg-emerald-500'
                      : 'bg-amber-500'
                  }`}
                  style={{ width: `${d.percentage ?? 0}%` }}
                />
              </div>
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {d.percentage !== null ? `${d.percentage}% mastery (${d.correct}/${d.total})` : 'Not attempted yet'}
              </div>
            </button>
          ))}
        </div>

        {/* Quiz Builder Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-200 dark:border-sky-500/20">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
              ARRT Content Domain
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as 'All' | QuizCategory)}
              className="w-full min-h-[44px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm font-semibold text-slate-900 dark:text-white"
            >
              <option value="All">All 4 Domains ({activeQuestions.length} Qs)</option>
              {QUIZ_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat} ({activeQuestions.filter((q) => q.category === cat).length} Qs)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
              Question Count
            </label>
            <select
              value={selectedLength}
              onChange={(e) => setSelectedLength(Number(e.target.value))}
              className="w-full min-h-[44px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm font-semibold text-slate-900 dark:text-white"
            >
              <option value={10}>10 Questions (Quick Drill)</option>
              <option value={20}>20 Questions (Domain Block)</option>
              <option value={50}>50 Questions (Half Registry)</option>
              <option value={0}>All Matching ({eligibleQuestions.length} Qs)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
              Quiz Mode
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['Practice', 'Mock Exam'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSelectedMode(m)}
                  className={`min-h-[44px] px-3 rounded-xl border text-xs font-extrabold cursor-pointer transition ${
                    selectedMode === m
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-slate-50 dark:bg-[#041434] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-sky-500/30'
                  }`}
                >
                  {m === 'Practice' ? 'Study Mode' : 'Board Exam'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={missedOnly}
              disabled={previouslyMissedIds.size === 0}
              onChange={(e) => setMissedOnly(e.target.checked)}
              className="w-4 h-4 rounded accent-sky-600"
            />
            <span>
              Focus on previously missed questions only ({previouslyMissedIds.size} available)
            </span>
          </label>

          <button
            type="button"
            disabled={eligibleQuestions.length === 0}
            onClick={startQuiz}
            className="min-h-[48px] px-6 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <Play className="w-4 h-4" />
            Start Quiz (
            {selectedLength === 0
              ? eligibleQuestions.length
              : Math.min(selectedLength, eligibleQuestions.length)}{' '}
            Questions)
          </button>
        </div>
      </div>

      {/* Personal Attempt History */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/25 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-sky-500" />
            Your Completed Quiz Attempts ({studentAttempts.length})
          </h3>
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Passing Benchmark: ≥ {ARRT_PASSING_PERCENT}%
          </span>
        </div>

        {studentAttempts.length === 0 ? (
          <div className="p-6 text-center rounded-xl bg-slate-50 dark:bg-[#041434] border border-dashed border-slate-300 dark:border-sky-500/25 text-xs text-slate-500 dark:text-slate-400">
            No completed quiz attempts yet. Start a Practice drill or Board Exam above to track your ARRT readiness!
          </div>
        ) : (
          <div className="space-y-2">
            {studentAttempts.slice(0, 12).map((att) => (
              <div
                key={att.id}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {att.scorePercent}% ({att.correctCount}/{att.totalQuestions})
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        att.passed
                          ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {att.passed ? 'Pass' : 'Review'}
                    </span>
                    <span className="text-xs font-semibold text-sky-700 dark:text-sky-300">
                      {att.mode} · {att.categoryFilter}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {new Date(att.completedAt).toLocaleString()} · {formatDuration(att.durationSeconds)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setReviewFilter('all');
                    setViewingHistoryAttempt(att);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-xs font-bold text-sky-700 dark:text-sky-300 hover:border-sky-500 cursor-pointer"
                >
                  Review Answers
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
