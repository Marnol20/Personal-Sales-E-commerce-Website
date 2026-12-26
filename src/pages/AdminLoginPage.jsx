import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { toSafeErrorMessage } from '../lib/security';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 60 * 1000;

export default function AdminLoginPage() {
  const { user, isAdmin, loading, signIn, resetPassword, isSupabaseConfigured } =
    useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberSession, setRememberSession] = useState(true);
  const [forgotMode, setForgotMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState(0);

  if (!loading && user && isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (Date.now() < lockoutUntil) {
      const secs = Math.ceil((lockoutUntil - Date.now()) / 1000);
      setError(`Too many failed attempts. Please wait ${secs} seconds before trying again.`);
      return;
    }

    setError('');
    setInfoMessage('');
    setSubmitting(true);

    const res = await signIn(email, password);
    setSubmitting(false);

    if (!res.success) {
      const nextAttempts = failedAttempts + 1;
      setFailedAttempts(nextAttempts);
      if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
        setLockoutUntil(Date.now() + LOCKOUT_MS);
        setFailedAttempts(0);
        setError('Too many failed login attempts. Locked for 60 seconds.');
      } else {
        setError(toSafeErrorMessage(res.error, 'Invalid email or password.'));
      }
      return;
    }

    setFailedAttempts(0);
    setLockoutUntil(0);
    navigate('/admin/dashboard', { replace: true });
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (submitting || !email.trim()) {
      setError('Please enter your administrator email address.');
      return;
    }
    setError('');
    setInfoMessage('');
    setSubmitting(true);

    const res = await resetPassword(email);
    setSubmitting(false);

    if (!res.success) {
      setError(res.error || 'Unable to send password reset email.');
      return;
    }

    setInfoMessage(
      'Password reset instructions have been sent to your email address.'
    );
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-lg shadow-navy-900/5 sm:p-9">
        <div className="text-center">
          <div className="mx-auto inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#EFEFEF] px-4 py-2.5 ring-1 ring-slate-200/80">
            <img
              src="/logo.png"
              alt="CEBU PLUMBING WATER TREATMENT SUPPLY AND SERVICES"
              className="h-10 w-auto object-contain"
            />
            <div className="text-left leading-tight">
              <span className="block text-sm font-extrabold text-navy-900">
                CEBU PLUMBING
              </span>
              <span className="block text-[10px] font-bold text-sky-700">
                WATER TREATMENT SUPPLY &amp; SERVICES
              </span>
            </div>
          </div>
          <h1 className="mt-5 text-xl font-bold tracking-tight text-navy-900">
            {forgotMode ? 'Reset Admin Password' : 'Admin Management Portal'}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            {forgotMode
              ? 'Enter your authorized administrator email to receive a reset link.'
              : 'Authorized personnel only. Sign in with your Supabase admin account.'}
          </p>
        </div>

        {!isSupabaseConfigured && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              Supabase environment variables are missing. Configure{' '}
              <code>VITE_SUPABASE_URL</code> and{' '}
              <code>VITE_SUPABASE_ANON_KEY</code>.
            </span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {infoMessage && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>{infoMessage}</span>
          </div>
        )}

        {forgotMode ? (
          <form onSubmit={handleForgotPassword} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="reset-email"
                className="block text-xs font-semibold text-slate-700"
              >
                Administrator Email
              </label>
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="cebuplumbingservicesandsupply@gmail.com"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 focus:border-navy-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-100"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !isSupabaseConfigured}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? 'Sending Link...' : 'Send Password Reset Link'}
            </button>

            <button
              type="button"
              onClick={() => {
                setForgotMode(false);
                setError('');
                setInfoMessage('');
              }}
              className="w-full text-center text-xs font-semibold text-navy-700 hover:text-navy-900 cursor-pointer"
            >
              Back to Login
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-slate-700"
              >
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="cebuplumbingservicesandsupply@gmail.com"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 focus:border-navy-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-100"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-slate-700"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-3.5 pr-10 text-sm text-slate-800 focus:border-navy-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-navy-800 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberSession}
                  onChange={(e) => setRememberSession(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-navy-800 focus:ring-navy-600"
                />
                Remember session
              </label>
              <button
                type="button"
                onClick={() => {
                  setForgotMode(true);
                  setError('');
                  setInfoMessage('');
                }}
                className="font-semibold text-sky-700 hover:text-navy-900 cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting || !isSupabaseConfigured}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-slate-100 pt-4 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-navy-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
