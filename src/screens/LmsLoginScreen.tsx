import React, { useState } from 'react';
import { Lock, LogIn } from 'lucide-react';
import { resolveLmsPortalUrl } from '../lib/supabaseClient';
import { SIGN_IN_PROMPT, signInWithLmsCredentials } from '../store/authSession';

const inputClass =
  'mt-1 w-full px-3 py-2.5 rounded-xl border border-[#064E3B]/25 bg-white text-sm text-[#17211C] focus:outline-none focus:ring-2 focus:ring-[#0F766E]';

/** Sign-in form for hosts that cannot receive the shared `.aivalytics.com` cookie. */
export const LmsLoginScreen: React.FC<{ notice: string | null }> = ({ notice }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const message = error ?? (notice === SIGN_IN_PROMPT ? null : notice);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    const failure = await signInWithLmsCredentials(email, password);
    setError(failure);
    setSubmitting(false);
  };

  return (
    <div className="w-full h-full bg-[#F5F7F6] text-[#17211C] flex items-center justify-center p-6">
      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="max-w-md w-full bg-white rounded-2xl border border-[#064E3B]/15 shadow-xl p-6 space-y-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#064E3B] text-[#FFD43B] flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-lg font-bold text-[#064E3B]">Sign in to the simulation</h1>
        </div>
        <p className="text-sm text-[#17211C]/80 leading-relaxed">
          Use the same email and password as your AIvalytics LMS account.
        </p>
        <label className="block text-sm font-semibold">
          Email
          <input
            type="email"
            name="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block text-sm font-semibold">
          Password
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={inputClass}
          />
        </label>
        {message && (
          <p role="alert" className="text-sm text-[#B42318]">
            {message}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#064E3B] text-[#FFD43B] text-sm font-bold hover:bg-[#0F766E] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-default"
        >
          <LogIn className="w-4 h-4" />
          {submitting ? 'Signing in...' : 'Sign in'}
        </button>
        <a
          href={`${resolveLmsPortalUrl()}/login`}
          className="block text-center text-sm text-[#0F766E] underline"
        >
          Trouble signing in? Open the LMS
        </a>
      </form>
    </div>
  );
};
