import React, { useMemo, useState } from 'react';
import {
  Archive,
  BookOpen,
  CheckCircle2,
  Edit3,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { QUIZ_CATEGORIES } from '../data/arrtQuizQuestions';
import { QuizCategory, QuizQuestion, QuizQuestionSource } from '../types';

interface AdminQuizManagerPanelProps {
  questions: QuizQuestion[];
  adminName: string;
  onSaveQuestion: (question: QuizQuestion, isNew: boolean) => void;
  onDeleteQuestion: (questionId: string) => void;
}

const EMPTY_OPTIONS = ['', '', '', ''];

export const AdminQuizManagerPanel: React.FC<AdminQuizManagerPanelProps> = ({
  questions,
  adminName,
  onSaveQuestion,
  onDeleteQuestion,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | QuizCategory>('All');
  const [sourceFilter, setSourceFilter] = useState<'All' | QuizQuestionSource>('All');
  const [statusFilter, setStatusFilter] = useState<'active' | 'archived' | 'all'>('active');

  // Editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [category, setCategory] = useState<QuizCategory>('Patient Care');
  const [subcategory, setSubcategory] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [options, setOptions] = useState<string[]>([...EMPTY_OPTIONS]);
  const [correctIndex, setCorrectIndex] = useState<number>(0);
  const [explanation, setExplanation] = useState('');
  const [active, setActive] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openNewEditor = () => {
    setEditingId(null);
    setCategory('Patient Care');
    setSubcategory('');
    setQuestionText('');
    setOptions(['', '', '', '']);
    setCorrectIndex(0);
    setExplanation('');
    setActive(true);
    setFormError(null);
    setEditorOpen(true);
  };

  const openEditEditor = (q: QuizQuestion) => {
    setEditingId(q.id);
    setCategory(q.category);
    setSubcategory(q.subcategory);
    setQuestionText(q.question);
    const padded = [...q.options];
    while (padded.length < 4) padded.push('');
    setOptions(padded.slice(0, 4));
    const idx = padded.findIndex((o) => o === q.correctAnswer);
    setCorrectIndex(idx >= 0 ? idx : 0);
    setExplanation(q.explanation);
    setActive(q.active !== false);
    setFormError(null);
    setEditorOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedQ = questionText.trim();
    const trimmedSub = subcategory.trim() || 'General';
    const trimmedExp = explanation.trim();
    const cleanedOpts = options.map((o) => o.trim());

    if (trimmedQ.length < 10) {
      setFormError('Question text must be at least 10 characters.');
      return;
    }
    if (cleanedOpts.some((o) => o.length === 0)) {
      setFormError('All 4 answer choices (A–D) must be filled in.');
      return;
    }
    if (new Set(cleanedOpts).size !== cleanedOpts.length) {
      setFormError('All 4 answer choices must be unique.');
      return;
    }
    if (trimmedExp.length < 10) {
      setFormError('Please provide a clinical rationale/explanation (at least 10 characters).');
      return;
    }

    const existing = editingId ? questions.find((q) => q.id === editingId) : undefined;
    const nextNum =
      existing?.questionNumber ||
      Math.max(0, ...questions.map((q) => q.questionNumber || 0)) + 1;

    const saved: QuizQuestion = {
      id: existing ? existing.id : `ARRT-CUSTOM-${Date.now()}`,
      questionNumber: nextNum,
      category,
      subcategory: trimmedSub,
      question: trimmedQ,
      options: cleanedOpts,
      correctAnswer: cleanedOpts[correctIndex] || cleanedOpts[0],
      explanation: trimmedExp,
      active,
      source: existing?.source || 'Admin Custom',
      updatedAt: new Date().toISOString(),
      updatedBy: adminName,
    };

    onSaveQuestion(saved, !existing);
    setEditorOpen(false);
    setEditingId(null);
  };

  const filteredQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return questions.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (sourceFilter !== 'All' && (item.source || 'Admin Custom') !== sourceFilter) return false;
      const isAct = item.active !== false;
      if (statusFilter === 'active' && !isAct) return false;
      if (statusFilter === 'archived' && isAct) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.subcategory.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.options.some((o) => o.toLowerCase().includes(q))
      );
    });
  }, [questions, searchQuery, categoryFilter, sourceFilter, statusFilter]);

  return (
    <div className="space-y-5">
      {/* Header & Domain Counts */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/25 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-sky-500" />
              ARRT Registry Quiz Question Bank
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Add new questions, edit existing items or rationales, or archive questions. All changes sync live to students.
            </p>
          </div>
          <button
            type="button"
            onClick={openNewEditor}
            className="min-h-[44px] px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Quiz Question
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {QUIZ_CATEGORIES.map((cat) => {
            const activeCount = questions.filter((q) => q.category === cat && q.active !== false).length;
            const totalCount = questions.filter((q) => q.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter((prev) => (prev === cat ? 'All' : cat))}
                className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-sky-50 dark:bg-sky-500/20 border-sky-500'
                    : 'bg-slate-50 dark:bg-[#041434] border-slate-200 dark:border-sky-500/20 hover:border-sky-400'
                }`}
              >
                <div className="text-xs font-extrabold text-slate-900 dark:text-white">{cat}</div>
                <div className="text-lg font-extrabold text-sky-600 dark:text-sky-400 mt-0.5">
                  {activeCount}
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-1">
                    active / {totalCount}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Add / Edit Question Form */}
      {editorOpen && (
        <form
          onSubmit={handleSave}
          className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#071c46] border-2 border-sky-500/60 shadow-lg space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
              {editingId ? `Edit Question (${editingId})` : 'Create New ARRT Quiz Question'}
            </h4>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-sky-500/15 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-300 dark:border-rose-500/40 text-xs font-bold text-rose-700 dark:text-rose-300">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                ARRT Domain *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as QuizCategory)}
                className="w-full min-h-[42px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm text-slate-900 dark:text-white"
              >
                {QUIZ_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Subcategory / Topic *
              </label>
              <input
                type="text"
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                placeholder="e.g., Contrast Media, Fluoroscopy Safety, Spine"
                className="w-full min-h-[42px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-end">
              <label className="w-full min-h-[42px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="w-4 h-4 accent-sky-600"
                />
                <span>Active (Visible to Students)</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Question Stem *
            </label>
            <textarea
              rows={3}
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Write the clinical scenario or registry question..."
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
              Answer Choices (Select the radio button next to the single correct answer) *
            </div>
            {options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="correctOption"
                  checked={correctIndex === idx}
                  onChange={() => setCorrectIndex(idx)}
                  aria-label={`Mark option ${String.fromCharCode(65 + idx)} correct`}
                  className="w-4 h-4 accent-emerald-600 shrink-0 cursor-pointer"
                />
                <span className="w-6 text-xs font-extrabold text-slate-500 dark:text-slate-400">
                  {String.fromCharCode(65 + idx)}.
                </span>
                <input
                  type="text"
                  value={opt}
                  onChange={(e) => {
                    const next = [...options];
                    next[idx] = e.target.value;
                    setOptions(next);
                  }}
                  placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                  className={`flex-1 min-h-[40px] px-3 rounded-xl border text-sm text-slate-900 dark:text-white ${
                    correctIndex === idx
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-400'
                      : 'bg-slate-50 dark:bg-[#041434] border-slate-300 dark:border-sky-500/30'
                  }`}
                />
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Clinical Rationale / Explanation *
            </label>
            <textarea
              rows={3}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Explain why the correct answer is right and key ARRT principles..."
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="min-h-[42px] px-4 rounded-xl border border-slate-300 dark:border-sky-500/30 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              {editingId ? 'Save Question Changes' : 'Add Question to Bank'}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/25 shadow-sm flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search questions, options, rationales, or IDs..."
            className="w-full min-h-[40px] pl-9 pr-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'All' | QuizCategory)}
          className="min-h-[40px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-bold text-slate-700 dark:text-slate-200"
        >
          <option value="All">All Domains</option>
          {QUIZ_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value as 'All' | QuizQuestionSource)}
          className="min-h-[40px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-bold text-slate-700 dark:text-slate-200"
        >
          <option value="All">All Sources</option>
          <option value="ARRT Baseline">ARRT Baseline (1–100)</option>
          <option value="Clinical Expansion">Clinical Expansion (101–120)</option>
          <option value="Admin Custom">Admin Custom</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'active' | 'archived' | 'all')}
          className="min-h-[40px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-bold text-slate-700 dark:text-slate-200"
        >
          <option value="active">Active Only</option>
          <option value="archived">Archived Only</option>
          <option value="all">All Statuses</option>
        </select>

        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-auto">
          Showing {filteredQuestions.length} of {questions.length}
        </span>
      </div>

      {/* Question List */}
      <div className="space-y-3">
        {filteredQuestions.map((q) => {
          const isAct = q.active !== false;
          return (
            <div
              key={q.id}
              className={`p-4 rounded-2xl border bg-white dark:bg-[#071c46]/90 shadow-sm space-y-2.5 ${
                isAct
                  ? 'border-slate-200 dark:border-sky-500/25'
                  : 'border-amber-300/70 dark:border-amber-500/30 opacity-75'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-slate-100 dark:bg-[#041434] text-slate-700 dark:text-slate-300">
                    {q.questionNumber ? `#${q.questionNumber}` : q.id}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300">
                    {q.category}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {q.subcategory}
                  </span>
                  {q.source && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-sky-500/10 text-slate-600 dark:text-sky-200">
                      {q.source}
                    </span>
                  )}
                  {!isAct && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300">
                      Archived
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditEditor(q)}
                    className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-sky-500/30 bg-slate-50 dark:bg-[#041434] text-xs font-bold text-sky-700 dark:text-sky-300 hover:border-sky-500 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSaveQuestion(
                        {
                          ...q,
                          active: !isAct,
                          updatedAt: new Date().toISOString(),
                          updatedBy: adminName,
                        },
                        false
                      )
                    }
                    className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-sky-500/30 bg-slate-50 dark:bg-[#041434] text-xs font-bold text-slate-700 dark:text-slate-300 hover:border-amber-500 inline-flex items-center gap-1 cursor-pointer"
                  >
                    {isAct ? (
                      <>
                        <Archive className="w-3.5 h-3.5" />
                        Archive
                      </>
                    ) : (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" />
                        Restore
                      </>
                    )}
                  </button>
                  {confirmDeleteId === q.id ? (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteQuestion(q.id);
                        setConfirmDeleteId(null);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-extrabold cursor-pointer"
                    >
                      Confirm Delete
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(q.id)}
                      className="px-2 py-1 rounded-lg border border-rose-300 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 cursor-pointer"
                      title="Delete question"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                {q.question}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 text-xs">
                {q.options.map((opt, i) => {
                  const isRight = opt === q.correctAnswer;
                  return (
                    <div
                      key={`${q.id}-opt-${i}`}
                      className={`px-3 py-1.5 rounded-lg border ${
                        isRight
                          ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-400/60 text-emerald-900 dark:text-emerald-200 font-bold'
                          : 'bg-slate-50 dark:bg-[#041434] border-slate-200 dark:border-sky-500/15 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <span className="font-extrabold mr-1.5">{String.fromCharCode(65 + i)}.</span>
                      {opt}
                    </div>
                  );
                })}
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1 border-t border-slate-100 dark:border-sky-500/15">
                <span className="font-bold text-slate-700 dark:text-slate-200">Rationale: </span>
                {q.explanation}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
