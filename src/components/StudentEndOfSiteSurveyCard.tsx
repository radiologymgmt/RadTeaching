import React, { useState } from 'react';
import { CheckCircle2, Star } from 'lucide-react';
import { EndOfSiteSurveyAssignment } from '../types';

interface StudentEndOfSiteSurveyCardProps {
  surveys: EndOfSiteSurveyAssignment[];
  onSubmitSurvey: (surveyId: string, score: string, comment: string) => void;
}

const SURVEY_SCORE_OPTIONS = [
  '5 - Exceptional Preceptor & Equipment',
  '4 - Good Clinical Volume & Support',
  '3 - Adequate Experience',
  '2 - Limited Exam Volume / Support',
  '1 - Needs Immediate Program Review',
];

export const StudentEndOfSiteSurveyCard: React.FC<StudentEndOfSiteSurveyCardProps> = ({
  surveys,
  onSubmitSurvey,
}) => {
  const [scores, setScores] = useState<Record<string, string>>({});
  const [comments, setComments] = useState<Record<string, string>>({});

  // STRICT GATE: Completely hidden unless Admin explicitly assigned at least one survey
  const assignedSurveys = surveys.filter((s) => s.assigned);
  if (assignedSurveys.length === 0) return null;

  return (
    <div className="space-y-3 text-xs">
      {assignedSurveys.map((srv) => {
        const currentScore = scores[srv.id] || SURVEY_SCORE_OPTIONS[0];
        const currentComment = comments[srv.id] || '';
        return (
          <div
            key={srv.id}
            className="p-3.5 rounded-xl bg-white dark:bg-[#041434] border border-slate-200 dark:border-sky-500/25 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-500" />
                <span>
                  {srv.siteCode} — {srv.siteName}
                </span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  srv.completed
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200'
                }`}
              >
                {srv.completed ? 'Submitted' : 'Action Needed'}
              </span>
            </div>

            {srv.completed ? (
              <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Thank you! Your evaluation ({srv.score}) for <strong>{srv.siteCode}</strong> was
                  recorded on {srv.submittedAt}.
                </span>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
                    Overall Clinical Site &amp; Preceptor Rating
                  </label>
                  <select
                    value={currentScore}
                    onChange={(e) => setScores((prev) => ({ ...prev, [srv.id]: e.target.value }))}
                    className="w-full min-h-[38px] px-3 rounded-xl bg-slate-50 dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
                  >
                    {SURVEY_SCORE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
                    Preceptor Guidance, Equipment &amp; Exam Volume Feedback
                  </label>
                  <textarea
                    rows={2}
                    value={currentComment}
                    onChange={(e) => setComments((prev) => ({ ...prev, [srv.id]: e.target.value }))}
                    placeholder="Share constructive feedback about your rotation at this clinical site..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onSubmitSurvey(srv.id, currentScore, currentComment.trim())}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-600 to-blue-700 text-white dark:from-sky-400 dark:to-blue-500 dark:text-[#041434] font-extrabold text-xs cursor-pointer"
                >
                  Submit Site Evaluation
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
