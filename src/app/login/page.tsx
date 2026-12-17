'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, Sparkles, Ticket, User } from 'lucide-react';
import { LoginBackground3D } from '@/components/LoginBackground3D';
import {
  playCancelSound,
  playClickFeedback,
  playLoginSound,
  playSignupSound,
  playToggleSound,
} from '@/utils/feedback';

type AuthMode = 'login' | 'signup' | 'forgot';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    playClickFeedback();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const endpoint =
        mode === 'login'
          ? '/api/auth/login'
          : mode === 'signup'
          ? '/api/auth/signup'
          : '/api/auth/forgot-password';

      const payload =
        mode === 'login'
          ? { email, password, rememberMe }
          : mode === 'signup'
          ? { name, email, password }
          : { email, newPassword: password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        playCancelSound();
        setError(data.error || 'Something went wrong.');
        setLoading(false);
        return;
      }

      if (mode === 'signup') {
        playSignupSound();
      } else {
        playLoginSound();
      }
      if (mode === 'forgot') {
        setSuccessMsg(data.message || 'Password updated! Please sign in.');
        setMode('login');
        setPassword('');
        setLoading(false);
      } else {
        router.push('/');
        router.refresh();
      }
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#06050a] px-4 py-12 text-white">
      <LoginBackground3D />
      {/* Deep Purple & Amber Ambient Orbs */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-purple-700/30 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-amber-500/20 blur-[120px]" />

      <Link
        href="/"
        className="absolute left-6 top-6 flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-zinc-300 backdrop-blur-md transition-colors hover:bg-white/15 hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Cineverse
      </Link>

      {/* Glassmorphism Card */}
      <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/15 bg-white/[0.04] p-7 sm:p-9 shadow-[0_24px_80px_rgba(88,28,135,0.35)] backdrop-blur-2xl">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 text-black shadow-lg shadow-amber-400/25">
            <Ticket className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-black tracking-tight text-white">
            {mode === 'login'
              ? 'Welcome back to Cineverse'
              : mode === 'signup'
              ? 'Create your Cineverse ID'
              : 'Reset your password'}
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            {mode === 'login'
              ? 'Sign in to book 3D seats & access your QR tickets'
              : mode === 'signup'
              ? 'Join for instant 3D seat selection & express snacks'
              : 'Enter your email and choose a new password'}
          </p>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-300">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'signup' && (
            <div className="relative">
              <User className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                className="w-full rounded-xl border border-white/10 bg-black/40 py-3 pl-10 pr-4 text-sm text-white placeholder-zinc-500 outline-none transition-colors focus:border-purple-400"
              />
            </div>
          )}

          <div className="relative">
            <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full rounded-xl border border-white/10 bg-black/40 py-3 pl-10 pr-4 text-sm text-white placeholder-zinc-500 outline-none transition-colors focus:border-purple-400"
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'forgot' ? 'New Password (min 6 chars)' : 'Password'}
              className="w-full rounded-xl border border-white/10 bg-black/40 py-3 pl-10 pr-11 text-sm text-white placeholder-zinc-500 outline-none transition-colors focus:border-purple-400"
            />
            <button
              type="button"
              onClick={() => {
                playToggleSound(!showPassword);
                setShowPassword(!showPassword);
              }}
              className="absolute right-3.5 top-3.5 text-zinc-400 hover:text-white"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {mode === 'login' && (
            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-white/20 bg-black/50 accent-purple-500"
                />
                Remember me
              </label>
              <button
                type="button"
                onClick={() => {
                  setMode('forgot');
                  setError('');
                }}
                className="font-semibold text-purple-300 hover:text-amber-400"
              >
                Forgot password?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-diagonal w-full rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-amber-500 py-3.5 text-xs font-black uppercase tracking-wider text-white shadow-lg shadow-purple-600/30 transition-all hover:scale-[1.02] disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In'
              : mode === 'signup'
              ? 'Create Account'
              : 'Reset Password'}
          </button>
        </form>

        {mode !== 'forgot' && (
          <>
            <div className="my-5 flex items-center gap-3 text-[11px] text-zinc-500">
              <div className="h-px flex-1 bg-white/10" />
              OR CONTINUE WITH
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  playClickFeedback();
                  setError('Google OAuth requires client credentials; use Email Sign Up or Sign In above.');
                }}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-400" /> Google
              </button>
              <button
                type="button"
                onClick={() => {
                  playClickFeedback();
                  setError('Apple Sign-In requires Apple Developer ID; use Email Sign Up or Sign In above.');
                }}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
              >
                <Sparkles className="h-3.5 w-3.5 text-purple-400" /> Apple
              </button>
            </div>
          </>
        )}

        <p className="mt-6 text-center text-xs text-zinc-400">
          {mode === 'login' ? (
            <>
              New to Cineverse?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                className="font-bold text-amber-400 hover:underline"
              >
                Sign up
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className="font-bold text-amber-400 hover:underline"
              >
                Sign in
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
