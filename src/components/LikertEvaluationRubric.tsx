import React from 'react';
import { Award, Calendar, Star } from 'lucide-react';
import {
  LIKERT_RUBRIC_DOMAINS,
  LIKERT_SCALE_LABELS,
} from '../data/clinicalData';
import { LikertDomainKey, LikertRubricScores } from '../types';

export function calculateProfessionalismGpa(scores: LikertRubricScores): number {
  const values = LIKERT_RUBRIC_DOMAINS.map((d) => scores[d.key] ?? 3);
  const sum = values.reduce((acc, v) => acc + v, 0);
  return Number((sum / values.length).toFixed(2));
}

export function getGpaPerformanceTier(gpa: number): string {
  if (gpa >= 4.5) return 'Exceeds Expectations';
  if (gpa >= 3.75) return 'Proficient';
  if (gpa >= 3.0) return 'Satisfactory';
  if (gpa >= 2.0) return 'Developing';
  return 'Unsatisfactory';
}

interface LikertEvaluationRubricProps {
  variant: 'desktop' | 'mobile';
  evaluationWeek: string;
  setEvaluationWeek: (val: string) => void;
  scores: LikertRubricScores;
  onChangeScore: (key: LikertDomainKey, score: number) => void;
}

export const LikertEvaluationRubric: React.FC<LikertEvaluationRubricProps> = ({
  variant,
  evaluationWeek,
  setEvaluationWeek,
  scores,
  onChangeScore,
}) => {
  const isMobile = variant === 'mobile';
  const gpa = calculateProfessionalismGpa(scores);
  const tier = getGpaPerformanceTier(gpa);

  return (
    <div className="space-y-3.5">
      {/* Week + Live Auto-Calculated Professionalism GPA */}
      <div
        className={`grid ${
          isMobile ? 'grid-cols-1 gap-3' : 'grid-cols-1 md:grid-cols-2 gap-3.5'
        } items-stretch`}
      >
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
          <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1.5">
            <Calendar className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            Evaluation Period / Week
          </label>
          <input
            type="text"
            value={evaluationWeek}
            onChange={(e) => setEvaluationWeek(e.target.value)}
            placeholder="e.g., Week 12 · Dec 2026"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>

        <div className="rounded-lg border border-cyan-300/80 dark:border-cyan-500/35 bg-cyan-50/70 dark:bg-cyan-950/25 p-3 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-cyan-800 dark:text-cyan-300 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" />
              Overall Professionalism GPA
            </p>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 mt-0.5">
              {tier}
            </p>
          </div>
          <div className="text-right">
            <span className="text-2xl font-extrabold tabular-nums text-cyan-700 dark:text-cyan-300">
              {gpa.toFixed(2)}
            </span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {' '}
              / 5.00
            </span>
          </div>
        </div>
      </div>

      {/* 5-Point Likert Scale Key */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-400">
        <span className="font-bold text-slate-700 dark:text-slate-200">5-Point Likert Scale:</span>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {[1, 2, 3, 4, 5].map((num) => (
            <span key={num} className="tabular-nums">
              <strong className="text-slate-900 dark:text-slate-100">{num}</strong> ={' '}
              {LIKERT_SCALE_LABELS[num]}
            </span>
          ))}
        </div>
      </div>

      {/* 5 Clinical & Affective Domains */}
      <div className="space-y-2.5">
        {LIKERT_RUBRIC_DOMAINS.map((domain) => {
          const selectedValue = scores[domain.key] ?? 4;
          return (
            <div
              key={domain.key}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/70 p-3 space-y-2"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-1.5">
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    {domain.label}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {domain.description}
                  </p>
                </div>
                <span className="text-[11px] font-bold tabular-nums text-cyan-700 dark:text-cyan-300 shrink-0">
                  {selectedValue}/5 · {LIKERT_SCALE_LABELS[selectedValue]}
                </span>
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((scoreVal) => {
                  const active = selectedValue === scoreVal;
                  return (
                    <button
                      key={scoreVal}
                      type="button"
                      onClick={() => onChangeScore(domain.key, scoreVal)}
                      className={`${
                        isMobile ? 'min-h-[44px]' : 'min-h-[38px]'
                      } rounded-lg border text-xs font-bold tabular-nums transition cursor-pointer flex flex-col items-center justify-center ${
                        active
                          ? 'border-cyan-500 bg-cyan-600 text-white shadow-sm'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-cyan-400 dark:hover:border-cyan-500/60'
                      }`}
                      title={`${scoreVal} - ${LIKERT_SCALE_LABELS[scoreVal]}`}
                    >
                      <span>{scoreVal}</span>
                      {!isMobile && (
                        <span
                          className={`text-[9px] font-medium truncate max-w-full px-1 ${
                            active ? 'text-cyan-100' : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {scoreVal === 1
                            ? 'Unsat.'
                            : scoreVal === 5
                            ? 'Exceeds'
                            : LIKERT_SCALE_LABELS[scoreVal]}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface LikertScoreBreakdownProps {
  rubricScores?: LikertRubricScores;
  professionalismGpa?: number;
  evaluationWeek?: string;
  compact?: boolean;
  hideGpa?: boolean;
}

export const LikertScoreBreakdown: React.FC<LikertScoreBreakdownProps> = ({
  rubricScores,
  professionalismGpa,
  evaluationWeek,
  compact = false,
  hideGpa = false,
}) => {
  if (!rubricScores) return null;
  const gpa = professionalismGpa ?? calculateProfessionalismGpa(rubricScores);

  return (
    <div className="mt-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-3 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
          <Star className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
          Weekly 5-Point Clinical &amp; Affective Rubric
          {evaluationWeek ? ` · ${evaluationWeek}` : ''}
        </span>
        {!hideGpa && (
          <span className="text-xs font-extrabold tabular-nums text-cyan-700 dark:text-cyan-300">
            Professionalism GPA: {gpa.toFixed(2)} / 5.00
          </span>
        )}
      </div>

      <div className={`grid ${compact ? 'grid-cols-1 gap-1.5' : 'grid-cols-1 sm:grid-cols-2 gap-2'}`}>
        {LIKERT_RUBRIC_DOMAINS.map((domain) => {
          const val = rubricScores[domain.key] ?? 0;
          const pct = Math.min(100, (val / 5) * 100);
          return (
            <div key={domain.key} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="text-slate-700 dark:text-slate-300 font-medium truncate">
                  {domain.label}
                </span>
                <span className="font-bold tabular-nums text-slate-900 dark:text-white shrink-0">
                  {val}.0 / 5
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    val >= 4
                      ? 'bg-emerald-500 dark:bg-emerald-400'
                      : val === 3
                      ? 'bg-cyan-500 dark:bg-cyan-400'
                      : 'bg-amber-500 dark:bg-amber-400'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
