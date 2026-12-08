import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  KeyRound,
  Lock,
  QrCode,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { LEAD_PROCTOR_FASTPASS_PIN } from '../data/clinicalData';
import { CompetencyLog } from '../types';

interface QrFastPassModalProps {
  isOpen: boolean;
  onClose: () => void;
  topPendingLog: CompetencyLog | undefined;
  studentName: string;
  onVerifyWithPin: (logId: string, token: string, pin: string) => boolean;
}

function generateFastPassToken(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `RAD-FAST-${suffix}`;
}

/**
 * Deterministic visual QR-style matrix generated from the time-limited token string
 * so the bedside token visibly regenerates on every refresh.
 */
function buildQrMatrix(seed: string): boolean[][] {
  const size = 15;
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const isBorder = r === 0 || r === 4 || c === 0 || c === 4;
        const isCenter = r === 2 && c === 2;
        grid[r0 + r][c0 + c] = isBorder || isCenter;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 5);
  drawFinder(size - 5, 0);

  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 6 && c < 6;
      const inTopRight = r < 6 && c >= size - 6;
      const inBottomLeft = r >= size - 6 && c < 6;
      if (inTopLeft || inTopRight || inBottomLeft) continue;
      hash ^= (r * 31 + c * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      grid[r][c] = (hash >>> 28) % 2 === 0;
    }
  }

  return grid;
}

export const QrFastPassModal: React.FC<QrFastPassModalProps> = ({
  isOpen,
  onClose,
  topPendingLog,
  studentName,
  onVerifyWithPin,
}) => {
  const [token, setToken] = useState<string>(() => generateFastPassToken());
  const [secondsLeft, setSecondsLeft] = useState<number>(120);
  const [pinInput, setPinInput] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [verifiedSuccess, setVerifiedSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setToken(generateFastPassToken());
    setSecondsLeft(120);
    setPinInput('');
    setErrorMsg('');
    setVerifiedSuccess(null);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || verifiedSuccess) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setToken(generateFastPassToken());
          return 120;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, verifiedSuccess]);

  const qrMatrix = useMemo(() => buildQrMatrix(token), [token]);

  if (!isOpen) return null;

  const formattedTimer = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`;

  const handleRefreshToken = () => {
    setToken(generateFastPassToken());
    setSecondsLeft(120);
    setErrorMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topPendingLog) return;
    const cleaned = pinInput.trim();
    if (cleaned.length !== 4) {
      setErrorMsg('Enter the 4-digit Lead Proctor PIN.');
      return;
    }
    const ok = onVerifyWithPin(topPendingLog.id, token, cleaned);
    if (!ok) {
      setErrorMsg(`Invalid Lead Proctor PIN. Demo Lead Proctor PIN is ${LEAD_PROCTOR_FASTPASS_PIN}.`);
      return;
    }
    setErrorMsg('');
    setVerifiedSuccess(`${topPendingLog.id} · ${topPendingLog.procedureName}`);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-400/35 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-slate-50 dark:bg-[#041434] border-b border-slate-200 dark:border-sky-500/25 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-sky-100 dark:bg-sky-500/20 border border-sky-300 dark:border-sky-400/40 flex items-center justify-center shrink-0">
              <QrCode className="w-5 h-5 text-sky-700 dark:text-sky-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-slate-900 dark:text-white truncate">
                Bedside QR Fast-Pass Sign-Off
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Co-present Lead Proctor verification for {studentName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR Fast-Pass modal"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200 dark:text-slate-400 dark:hover:text-white dark:hover:bg-sky-950/60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {verifiedSuccess ? (
            <div className="py-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-500/20 border border-emerald-300 dark:border-emerald-400/40 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6 text-emerald-700 dark:text-emerald-300" />
              </div>
              <div className="text-base font-extrabold text-slate-900 dark:text-white">
                Competency Verified &amp; Locked Bedside
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 max-w-sm mx-auto">
                <strong>{verifiedSuccess}</strong> has been attested with token{' '}
                <span className="font-mono text-sky-700 dark:text-sky-300">{token}</span> and written to the Admin System Audit Trail (<span className="font-mono">QR_FASTPASS_SIGN_OFF</span>).
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white dark:bg-sky-400 dark:hover:bg-sky-300 dark:text-[#041434] font-extrabold text-xs cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : !topPendingLog ? (
            <div className="py-6 text-center space-y-3">
              <ShieldCheck className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                No Pending Competencies Awaiting Sign-Off
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                All of your documented radiology exams are already verified. Log a new competency first to use Bedside QR Fast-Pass.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-[#041434] dark:text-slate-200 text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          ) : (
            <>
              {/* Target Pending Competency Strip */}
              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-400/40 space-y-1">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-amber-800 dark:text-amber-300 font-bold">
                  <span>TOP PENDING COMPETENCY · {topPendingLog.id}</span>
                  <span>{topPendingLog.datePerformed}</span>
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {topPendingLog.procedureName}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  {topPendingLog.siteName} · {topPendingLog.viewsTaken}
                </div>
              </div>

              {/* QR Matrix + Time-Limited Token */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center p-4 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/25">
                <div className="sm:col-span-5 flex justify-center">
                  <div className="p-3 rounded-xl bg-white border border-slate-300 shadow-sm">
                    <svg
                      viewBox="0 0 15 15"
                      className="w-32 h-32 text-[#041434]"
                      aria-label={`Bedside QR code for ${token}`}
                    >
                      {qrMatrix.map((row, r) =>
                        row.map((filled, c) =>
                          filled ? (
                            <rect
                              key={`${r}-${c}`}
                              x={c}
                              y={r}
                              width={0.95}
                              height={0.95}
                              fill="currentColor"
                            />
                          ) : null
                        )
                      )}
                    </svg>
                  </div>
                </div>

                <div className="sm:col-span-7 space-y-2.5">
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Time-Limited Bedside Token
                    </div>
                    <div className="text-xl font-mono font-extrabold tracking-wider text-sky-700 dark:text-sky-300 mt-0.5 tabular-nums">
                      {token}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    <span>Expires in {formattedTimer}</span>
                    <button
                      type="button"
                      onClick={handleRefreshToken}
                      className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-sky-700 dark:text-sky-300 hover:underline cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Rotate</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    Present this screen to your co-present Lead Proctor to immediately sign &amp; lock this exam bedside.
                  </p>
                </div>
              </div>

              {/* 4-Digit Lead Proctor PIN Entry */}
              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="flex items-center justify-between text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
                    <span className="flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Lead Proctor 4-Digit PIN *</span>
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      Demo PIN: {LEAD_PROCTOR_FASTPASS_PIN}
                    </span>
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    required
                    placeholder="Enter 4-digit PIN (1090)"
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                      setErrorMsg('');
                    }}
                    className="w-full min-h-[46px] px-4 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/35 text-slate-900 dark:text-white text-center text-lg font-mono tracking-[0.5em] placeholder:tracking-normal placeholder:text-sm placeholder:text-slate-400 focus:outline-none focus:border-sky-500 dark:focus:border-sky-400"
                  />
                  {errorMsg && (
                    <p className="text-xs font-semibold text-rose-700 dark:text-rose-300 mt-1.5">
                      {errorMsg}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 min-h-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-[#041434] dark:text-slate-300 text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white dark:from-sky-400 dark:to-blue-600 dark:text-[#041434] font-extrabold text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer"
                  >
                    <Lock className="w-4 h-4" />
                    <span>Verify &amp; Lock Competency Bedside</span>
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
