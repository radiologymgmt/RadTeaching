import React, { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth';
import { AlertTriangle, CheckCircle2, KeyRound, LogOut, Mail, RefreshCw, ShieldAlert } from 'lucide-react';
import { auth, formatDisplayLogin, resolveLoginIdentifier } from '../lib/firebase';

export type EmailAuthMode = 'signin' | 'register' | 'reset';

interface EmailPasswordAuthFormProps {
  disabled?: boolean;
  onSuccessMessage?: (msg: string) => void;
  onVerifiedRefresh?: (user: User) => void;
  compact?: boolean;
}

function friendlyAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. If this is your first login, select "First-Time Setup" to create your password.';
    case 'auth/email-already-in-use':
      return 'An account already exists for this email. Switch to "Sign In" or use "Reset Password".';
    case 'auth/weak-password':
      return 'Password must be at least 8 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid organization email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a minute before trying again.';
    case 'auth/network-request-failed':
      return 'Network unavailable. Check your connection and try again.';
    default:
      return err instanceof Error ? err.message : 'Unable to complete sign-in.';
  }
}

export const EmailPasswordAuthForm: React.FC<EmailPasswordAuthFormProps> = ({
  disabled = false,
  onSuccessMessage,
  onVerifiedRefresh,
  compact = false,
}) => {
  const [mode, setMode] = useState<EmailAuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    const resolvedLoginEmail = resolveLoginIdentifier(email);
    if (!resolvedLoginEmail) {
      setErrorMsg('Please enter your organization email or test username.');
      return;
    }

    if (mode === 'reset') {
      if (resolvedLoginEmail.endsWith('@test.radteaching.local')) {
        setErrorMsg(
          'Test username accounts do not have external emails. Ask your Program Admin to set a new password in User Creation.'
        );
        return;
      }
      setBusy(true);
      try {
        await sendPasswordResetEmail(auth, resolvedLoginEmail);
        const msg = `Password reset link sent to ${resolvedLoginEmail}. Check your inbox (and spam folder).`;
        setInfoMsg(msg);
        onSuccessMessage?.(msg);
      } catch (err) {
        setErrorMsg(friendlyAuthError(err));
      } finally {
        setBusy(false);
      }
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'register' && password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      if (mode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, resolvedLoginEmail, password);
        await sendEmailVerification(cred.user);
        setPendingVerifyEmail(resolvedLoginEmail);
        const msg = `Verification email sent to ${resolvedLoginEmail}. Click the link in your inbox, then tap "I've Verified — Continue".`;
        setInfoMsg(msg);
        onSuccessMessage?.(msg);
      } else {
        await signInWithEmailAndPassword(auth, resolvedLoginEmail, password);
        onSuccessMessage?.('Signed in. Loading your clinical workspace...');
      }
    } catch (err) {
      setErrorMsg(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerification = async () => {
    const user = auth.currentUser;
    if (!user) return;
    setBusy(true);
    setErrorMsg('');
    try {
      await sendEmailVerification(user);
      setInfoMsg(`Fresh verification email sent to ${user.email}.`);
    } catch (err) {
      setErrorMsg(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleCheckVerified = async () => {
    const user = auth.currentUser;
    if (!user) return;
    setBusy(true);
    setErrorMsg('');
    try {
      await user.reload();
      await user.getIdToken(true);
      if (auth.currentUser?.emailVerified) {
        setPendingVerifyEmail('');
        onVerifiedRefresh?.(auth.currentUser);
      } else {
        setErrorMsg(
          'Email is not verified yet. Open the verification email in your inbox and click the link first.'
        );
      }
    } catch (err) {
      setErrorMsg(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Divider */}
      <div className="relative flex items-center py-1">
        <div className="flex-1 border-t border-slate-200 dark:border-sky-500/25" />
        <span className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Or Email / Test Username
        </span>
        <div className="flex-1 border-t border-slate-200 dark:border-sky-500/25" />
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/25">
        {(
          [
            { id: 'signin' as EmailAuthMode, label: 'Sign In' },
            { id: 'register' as EmailAuthMode, label: 'First-Time Setup' },
            { id: 'reset' as EmailAuthMode, label: 'Reset' },
          ]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setMode(tab.id);
              setErrorMsg('');
              setInfoMsg('');
            }}
            className={`min-h-[36px] px-2 rounded-lg text-[11px] font-extrabold transition cursor-pointer ${
              mode === tab.id
                ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434] shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {pendingVerifyEmail ? (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-500/40 space-y-3 text-left">
          <div className="flex items-start gap-2.5">
            <Mail className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-950 dark:text-amber-100 leading-relaxed">
              <div className="font-extrabold mb-1">Verify Your Email Address</div>
              We sent a verification link to <strong>{pendingVerifyEmail}</strong>. Click the link
              in your inbox (works with any hospital, school, Microsoft 365, or personal email),
              then continue below.
            </div>
          </div>
          {errorMsg && (
            <div className="text-xs font-semibold text-rose-700 dark:text-rose-300">{errorMsg}</div>
          )}
          {infoMsg && (
            <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              {infoMsg}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={handleCheckVerified}
              className="flex-1 min-h-[42px] px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
              I&apos;ve Verified — Continue
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleResendVerification}
              className="min-h-[42px] px-3 rounded-xl bg-white dark:bg-[#071c46] border border-amber-300 dark:border-amber-500/40 text-amber-900 dark:text-amber-200 text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              Resend Link
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-2.5 text-left">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              Email Address or Test Username
            </label>
            <input
              type="text"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@hospital.org or username (e.g. student1)"
              className={`w-full ${
                compact ? 'min-h-[44px]' : 'min-h-[46px]'
              } px-3.5 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500`}
            />
          </div>

          {mode !== 'reset' && (
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                {mode === 'register' ? 'Create Password (min. 6 characters)' : 'Password'}
              </label>
              <input
                type="password"
                required
                minLength={6}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full ${
                  compact ? 'min-h-[44px]' : 'min-h-[46px]'
                } px-3.5 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500`}
              />
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                Confirm Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full ${
                  compact ? 'min-h-[44px]' : 'min-h-[46px]'
                } px-3.5 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500`}
              />
            </div>
          )}

          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/40 text-xs font-semibold text-rose-700 dark:text-rose-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/40 text-xs font-semibold text-emerald-800 dark:text-emerald-200 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={disabled || busy}
            className="w-full min-h-[48px] px-4 rounded-xl bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-[#041434] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-60 shadow-sm"
          >
            <KeyRound className="w-4 h-4" />
            <span>
              {busy
                ? 'Please wait...'
                : mode === 'register'
                ? 'Create Account & Send Verification'
                : mode === 'reset'
                ? 'Send Password Reset Email'
                : 'Sign In'}
            </span>
          </button>
        </form>
      )}
    </div>
  );
};

interface ProvisioningBlockedCardProps {
  email: string;
  reason: 'not_provisioned' | 'archived' | 'not_verified';
  onSignOut: () => void;
  onVerifiedRefresh?: () => void;
}

export const ProvisioningBlockedCard: React.FC<ProvisioningBlockedCardProps> = ({
  email,
  reason,
  onSignOut,
  onVerifiedRefresh,
}) => {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const displayHandle = formatDisplayLogin(email);

  const handleResend = async () => {
    const u = auth.currentUser;
    if (!u) return;
    setBusy(true);
    try {
      await sendEmailVerification(u);
      setNote(`Verification email resent to ${u.email}.`);
    } catch (err) {
      setNote(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleRefresh = async () => {
    const u = auth.currentUser;
    if (!u) return;
    setBusy(true);
    try {
      await u.reload();
      await u.getIdToken(true);
      if (auth.currentUser?.emailVerified) {
        onVerifiedRefresh?.();
      } else {
        setNote('Still unverified — click the link in your inbox first, then try again.');
      }
    } catch (err) {
      setNote(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={`p-5 rounded-2xl border space-y-3 text-left ${
        reason === 'not_verified'
          ? 'bg-amber-50 dark:bg-amber-950/35 border-amber-300 dark:border-amber-500/40'
          : 'bg-rose-50 dark:bg-rose-950/35 border-rose-300 dark:border-rose-500/40'
      }`}
    >
      <div className="flex items-start gap-2.5">
        {reason === 'not_verified' ? (
          <Mail className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        ) : (
          <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
        )}
        <div className="space-y-1">
          <div
            className={`text-sm font-extrabold ${
              reason === 'not_verified'
                ? 'text-amber-950 dark:text-amber-100'
                : 'text-rose-900 dark:text-rose-100'
            }`}
          >
            {reason === 'archived'
              ? 'Account Archived (Historical Record)'
              : reason === 'not_verified'
              ? 'Email Verification Required'
              : 'Account Not Yet Provisioned'}
          </div>
          <p
            className={`text-xs leading-relaxed ${
              reason === 'not_verified'
                ? 'text-amber-900 dark:text-amber-200'
                : 'text-rose-800 dark:text-rose-200'
            }`}
          >
            {reason === 'archived' ? (
              <>
                <strong>{displayHandle}</strong> has been archived as a historical record by your
                Program Administrator and can no longer access active portals.
              </>
            ) : reason === 'not_verified' ? (
              <>
                <strong>{displayHandle}</strong> has not been verified yet. Click the verification
                link sent to your inbox, or ask your Program Admin to set a direct in-app password
                in <strong>User Creation</strong>.
              </>
            ) : (
              <>
                <strong>{displayHandle}</strong> is authenticated, but no active Student, Proctor,
                or Admin account exists for this login in this organization&apos;s RadTeaching
                portal. Ask your Program Administrator to add it under{' '}
                <strong>App Configuration → User Creation</strong>, then sign in again.
              </>
            )}
          </p>
          {note && (
            <div className="text-xs font-semibold text-sky-700 dark:text-sky-300 pt-1">{note}</div>
          )}
        </div>
      </div>

      {reason === 'not_verified' && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={handleRefresh}
            className="flex-1 min-h-[42px] px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
            I&apos;ve Verified — Continue
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleResend}
            className="min-h-[42px] px-3 rounded-xl bg-white dark:bg-[#071c46] border border-amber-300 dark:border-amber-500/40 text-amber-900 dark:text-amber-200 text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            Resend Link
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={async () => {
          await signOut(auth).catch(() => {});
          onSignOut();
        }}
        className="w-full min-h-[44px] px-4 rounded-xl bg-white dark:bg-[#071c46] border border-rose-300 dark:border-rose-500/40 text-rose-800 dark:text-rose-200 text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
      >
        <LogOut className="w-4 h-4" />
        Sign Out &amp; Use Another Account
      </button>
    </div>
  );
};
