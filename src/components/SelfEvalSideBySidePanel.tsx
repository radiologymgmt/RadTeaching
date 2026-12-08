import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Scale,
  Sparkles,
} from 'lucide-react';
import {
  DEFAULT_LIKERT_SCORES,
  LIKERT_RUBRIC_DOMAINS,
} from '../data/clinicalData';
import {
  LikertDomainKey,
  LikertRubricScores,
  StudentAssessment,
  StudentProfile,
  StudentSelfEvaluation,
} from '../types';
import {
  calculateProfessionalismGpa,
  LikertEvaluationRubric,
} from './LikertEvaluationRubric';

interface StudentSelfEvalPanelProps {
  variant: 'desktop' | 'mobile';
  studentId: string;
  studentName: string;
  selfEvaluations: StudentSelfEvaluation[];
  proctorEvaluations: StudentAssessment[];
  onSubmitSelfEvaluation: (payload: {
    studentId: string;
    studentName: string;
    evaluationWeek: string;
    rubricScores: LikertRubricScores;
    professionalismGpa: number;
    reflectiveJournal: string;
    clinicalTakeaway: string;
  }) => void;
}

export const StudentSelfEvalPanel: React.FC<StudentSelfEvalPanelProps> = ({
  variant,
  studentId,
  studentName,
  selfEvaluations,
  proctorEvaluations,
  onSubmitSelfEvaluation,
}) => {
  const [evaluationWeek, setEvaluationWeek] = useState('Week 12 · Dec 2026');
  const [scores, setScores] = useState<LikertRubricScores>({ ...DEFAULT_LIKERT_SCORES });
  const [reflectiveJournal, setReflectiveJournal] = useState('');
  const [clinicalTakeaway, setClinicalTakeaway] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const mySelfEvals = selfEvaluations.filter((e) => e.studentId === studentId);
  const myProctorEvals = proctorEvaluations.filter((e) => e.studentId === studentId);

  const handleScoreChange = (key: LikertDomainKey, value: number) => {
    setScores((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const gpa = calculateProfessionalismGpa(scores);
    onSubmitSelfEvaluation({
      studentId,
      studentName,
      evaluationWeek: evaluationWeek.trim() || 'Week 12 · Dec 2026',
      rubricScores: { ...scores },
      professionalismGpa: gpa,
      reflectiveJournal: reflectiveJournal.trim(),
      clinicalTakeaway: clinicalTakeaway.trim(),
    });
    setReflectiveJournal('');
    setClinicalTakeaway('');
    setSubmittedNotice(true);
    setTimeout(() => setSubmittedNotice(false), 3500);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 p-4 md:p-5 space-y-4">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Student 5-Point Clinical Self-Evaluation &amp; Reflective Journal
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Rate yourself on the same 5-Point Likert Clinical &amp; Affective Rubric used by your
            Proctors and record a weekly clinical reflection for advising discussions.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <LikertEvaluationRubric
            variant={variant}
            evaluationWeek={evaluationWeek}
            setEvaluationWeek={setEvaluationWeek}
            scores={scores}
            onChangeScore={handleScoreChange}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Weekly Reflective Clinical Journal (Optional)
              </label>
              <textarea
                rows={3}
                value={reflectiveJournal}
                onChange={(e) => setReflectiveJournal(e.target.value)}
                placeholder="Reflect on positioning challenges, trauma workflow, patient empathy, or radiation protection moments this week..."
                className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Key Clinical Takeaway / Next Week Focus
              </label>
              <textarea
                rows={3}
                value={clinicalTakeaway}
                onChange={(e) => setClinicalTakeaway(e.target.value)}
                placeholder="e.g., Practice oblique L-spine collimation and verbalize breath-hold instructions before every portable chest..."
                className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            {submittedNotice ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
                Self-evaluation &amp; journal saved for side-by-side Proctor/Advisor review.
              </span>
            ) : (
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Compared automatically against Proctor Likert evaluations in advising
              </span>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 text-xs font-bold transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Submit Self-Evaluation &amp; Journal
            </button>
          </div>
        </form>
      </div>

      {/* Previous Self-Evaluations & Journals with Side-by-Side Comparison */}
      {mySelfEvals.length > 0 && (
        <div className="rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 p-4 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            My Self-Evaluations &amp; Reflective Journals ({mySelfEvals.length})
          </h4>
          <div className="space-y-3">
            {mySelfEvals.map((selfEval) => {
              const matchedProctor = myProctorEvals.find(
                (pe) => pe.evaluationWeek === selfEval.evaluationWeek
              ) || myProctorEvals[0];
              return (
                <div
                  key={selfEval.id}
                  className="rounded-xl border border-slate-200 dark:border-sky-500/20 bg-slate-50/75 dark:bg-[#041434]/60 p-3.5 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {selfEval.evaluationWeek}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        Submitted {selfEval.date}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-xs font-bold tabular-nums">
                      <span className="text-sky-700 dark:text-sky-300">
                        Self Avg: {selfEval.professionalismGpa.toFixed(2)}/5
                      </span>
                      {matchedProctor?.professionalismGpa != null && (
                        <span className="text-teal-700 dark:text-teal-300">
                          Proctor Avg: {matchedProctor.professionalismGpa.toFixed(2)}/5
                        </span>
                      )}
                    </div>
                  </div>
                  {selfEval.reflectiveJournal && (
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      <strong className="text-slate-900 dark:text-white">Journal:</strong>{' '}
                      {selfEval.reflectiveJournal}
                    </p>
                  )}
                  {selfEval.clinicalTakeaway && (
                    <p className="text-xs text-sky-800 dark:text-sky-200">
                      <strong>Clinical Takeaway:</strong> {selfEval.clinicalTakeaway}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

interface EvalSideBySideComparisonPanelProps {
  students: StudentProfile[];
  selfEvaluations: StudentSelfEvaluation[];
  proctorEvaluations: StudentAssessment[];
  defaultStudentId?: string;
}

export const EvalSideBySideComparisonPanel: React.FC<EvalSideBySideComparisonPanelProps> = ({
  students,
  selfEvaluations,
  proctorEvaluations,
  defaultStudentId,
}) => {
  const [selectedStudentId, setSelectedStudentId] = useState(
    defaultStudentId || selfEvaluations[0]?.studentId || students[0]?.id || ''
  );

  const studentSelfEvals = useMemo(
    () => selfEvaluations.filter((e) => e.studentId === selectedStudentId),
    [selfEvaluations, selectedStudentId]
  );
  const studentProctorEvals = useMemo(
    () => proctorEvaluations.filter((e) => e.studentId === selectedStudentId && e.rubricScores),
    [proctorEvaluations, selectedStudentId]
  );

  const latestSelf = studentSelfEvals[0];
  const latestProctor =
    studentProctorEvals.find((p) => p.evaluationWeek === latestSelf?.evaluationWeek) ||
    studentProctorEvals[0];

  const selfGpa = latestSelf?.professionalismGpa ?? null;
  const proctorGpa =
    latestProctor?.professionalismGpa ??
    (latestProctor?.rubricScores
      ? calculateProfessionalismGpa(latestProctor.rubricScores)
      : null);
  const overallDelta =
    selfGpa !== null && proctorGpa !== null ? Number((selfGpa - proctorGpa).toFixed(2)) : null;

  return (
    <div className="rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 p-4 md:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Self-Evaluation vs. Proctor Rubric Comparison &amp; Advising Journal
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Compare Student Self-Score side-by-side against Proctor Likert scores to surface
            self-awareness gaps during clinical advising.
          </p>
        </div>

        <select
          value={selectedStudentId}
          onChange={(e) => setSelectedStudentId(e.target.value)}
          className="rounded-lg border border-slate-300 dark:border-sky-500/30 bg-slate-50 dark:bg-[#041434] px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
        >
          {students.map((st) => (
            <option key={st.id} value={st.id}>
              {st.name} ({st.cohort})
            </option>
          ))}
        </select>
      </div>

      {!latestSelf && !latestProctor ? (
        <div className="rounded-xl border border-slate-200 dark:border-sky-500/20 bg-slate-50/75 dark:bg-[#041434]/50 p-5 text-center text-xs text-slate-500 dark:text-slate-400">
          No Student Self-Evaluation or Proctor Likert evaluation submitted for this student yet.
        </div>
      ) : (
        <div className="space-y-4">
          {/* Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-sky-200 dark:border-sky-500/30 bg-sky-50/70 dark:bg-sky-500/10 p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                Student Self-Score Avg
              </div>
              <div className="text-xl font-extrabold tabular-nums text-slate-900 dark:text-white mt-0.5">
                {selfGpa !== null ? `${selfGpa.toFixed(2)} / 5.00` : 'Pending'}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {latestSelf ? latestSelf.evaluationWeek : 'Awaiting student submission'}
              </div>
            </div>

            <div className="rounded-xl border border-teal-200 dark:border-teal-500/30 bg-teal-50/70 dark:bg-teal-500/10 p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                Proctor Rubric Avg
              </div>
              <div className="text-xl font-extrabold tabular-nums text-slate-900 dark:text-white mt-0.5">
                {proctorGpa !== null ? `${proctorGpa.toFixed(2)} / 5.00` : 'Pending'}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {latestProctor
                  ? `${latestProctor.authorName} · ${latestProctor.evaluationWeek || latestProctor.date}`
                  : 'Awaiting proctor rubric'}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-sky-500/20 bg-slate-50/70 dark:bg-[#041434]/60 p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Self-Awareness Gap (Self − Proctor)
              </div>
              <div
                className={`text-xl font-extrabold tabular-nums mt-0.5 ${
                  overallDelta === null
                    ? 'text-slate-500'
                    : Math.abs(overallDelta) >= 0.6
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {overallDelta === null
                  ? '—'
                  : `${overallDelta > 0 ? '+' : ''}${overallDelta.toFixed(2)}`}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {overallDelta === null
                  ? 'Requires both evaluations'
                  : Math.abs(overallDelta) <= 0.4
                  ? 'Well-calibrated self-assessment'
                  : overallDelta > 0
                  ? 'Student rated higher than Proctor'
                  : 'Student self-rated conservatively'}
              </div>
            </div>
          </div>

          {/* Per-Domain Side-by-Side Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-sky-500/20">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-[#041434] text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-sky-500/20">
                  <th className="py-2 px-3 font-bold">Likert Clinical &amp; Affective Domain</th>
                  <th className="py-2 px-3 font-bold text-right">Student Self</th>
                  <th className="py-2 px-3 font-bold text-right">Proctor Score</th>
                  <th className="py-2 px-3 font-bold text-right">Delta (Gap)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-sky-500/15 bg-white dark:bg-[#071c46]/60">
                {LIKERT_RUBRIC_DOMAINS.map((domain) => {
                  const sVal = latestSelf?.rubricScores[domain.key];
                  const pVal = latestProctor?.rubricScores?.[domain.key];
                  const diff = sVal !== undefined && pVal !== undefined ? sVal - pVal : null;
                  return (
                    <tr key={domain.key}>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {domain.label}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {domain.description}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums font-bold text-sky-700 dark:text-sky-300">
                        {sVal !== undefined ? `${sVal}.0 / 5` : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums font-bold text-teal-700 dark:text-teal-300">
                        {pVal !== undefined ? `${pVal}.0 / 5` : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums font-extrabold">
                        {diff === null ? (
                          <span className="text-slate-400">—</span>
                        ) : diff === 0 ? (
                          <span className="text-emerald-600 dark:text-emerald-400">0.0 (Aligned)</span>
                        ) : (
                          <span
                            className={
                              Math.abs(diff) >= 1
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-sky-600 dark:text-sky-300'
                            }
                          >
                            {diff > 0 ? `+${diff.toFixed(1)}` : diff.toFixed(1)}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Reflective Journal Beside Proctor Notes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 dark:border-sky-500/20 bg-slate-50/75 dark:bg-[#041434]/60 p-3.5 space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                Student Reflective Clinical Journal
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                {latestSelf?.reflectiveJournal || 'No reflective journal entry submitted yet.'}
              </p>
              {latestSelf?.clinicalTakeaway && (
                <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">
                  <strong>Next-Week Focus:</strong> {latestSelf.clinicalTakeaway}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-sky-500/20 bg-slate-50/75 dark:bg-[#041434]/60 p-3.5 space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                Proctor Evaluation Summary
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                {latestProctor?.summary || 'No proctor evaluation summary on file.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
