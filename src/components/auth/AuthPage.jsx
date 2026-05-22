import React, { useState } from 'react';
import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { motion as Motion } from 'framer-motion';
import { toast } from 'react-hot-toast';

export default function AuthPage({ onAuth, isSignup, setIsSignup }) {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.password.length < 6) return toast.error('Password must be at least 6 characters');
    onAuth(formData.email, formData.password, formData.name, isSignup);
  };

  return (
    <div className="relative min-h-dvh overflow-hidden bg-slate-950">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(99,102,241,0.35),transparent)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_100%_100%,rgba(14,165,233,0.12),transparent_45%)]"
        aria-hidden
      />

      <div className="relative flex min-h-dvh items-center justify-center px-4 py-12 sm:px-6">
        <Motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[440px]"
        >
          <div className="mb-8 flex flex-col items-center text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 ring-1 ring-indigo-400/30">
              <Sparkles className="h-6 w-6 text-indigo-300" aria-hidden />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">NotesVault</h1>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
              Your notes, organized and synced. Sign in to open your vault.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/60 shadow-2xl shadow-black/40 ring-1 ring-white/5 backdrop-blur-xl">
            <div
              className="border-b border-slate-800/80 px-8 py-10 text-white"
              style={{
                background: `linear-gradient(135deg, rgba(124,58,237,0.92) 0%, rgba(99,102,241,0.9) 55%, rgba(59,130,246,0.85) 100%)`
              }}
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
                <ShieldCheck className="h-8 w-8" aria-hidden />
              </div>
              <p className="mt-6 text-center text-xs font-semibold uppercase tracking-[0.2em] text-indigo-100/90">
                {isSignup ? 'Create account' : 'Welcome back'}
              </p>
              <p className="mt-2 text-center text-sm text-indigo-100/80">
                {isSignup ? 'Set up your secure student vault' : 'Enter your credentials to continue'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-8">
              {isSignup && (
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-400">Full name</span>
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    placeholder="Alex Johnson"
                    required
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-950/50 px-4 py-3.5 text-sm text-slate-100 placeholder:text-slate-600 transition-colors focus:border-indigo-500/80 focus:ring-2 focus:ring-indigo-500/30"
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </label>
              )}
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-400">Email</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@university.edu"
                  required
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-950/50 px-4 py-3.5 text-sm text-slate-100 placeholder:text-slate-600 transition-colors focus:border-indigo-500/80 focus:ring-2 focus:ring-indigo-500/30"
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-400">Password</span>
                <input
                  type="password"
                  name="password"
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                  placeholder="••••••••"
                  required
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-950/50 px-4 py-3.5 text-sm text-slate-100 placeholder:text-slate-600 transition-colors focus:border-indigo-500/80 focus:ring-2 focus:ring-indigo-500/30"
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </label>

              <Motion.button
                type="submit"
                whileTap={{ scale: 0.98 }}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-900/30 transition-colors hover:bg-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
              >
                {isSignup ? 'Create vault' : 'Sign in'}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Motion.button>
            </form>

            <div className="border-t border-slate-800/80 bg-slate-950/40 px-8 py-6 text-center">
              <button
                type="button"
                onClick={() => setIsSignup(!isSignup)}
                className="text-sm font-medium text-indigo-400 transition-colors hover:text-indigo-300"
              >
                {isSignup ? 'Already have an account? Sign in' : 'New here? Create an account'}
              </button>
            </div>
          </div>

          <p className="mt-8 text-center text-[11px] text-slate-600">
            By continuing you agree to use this app responsibly for your own notes.
          </p>
        </Motion.div>
      </div>
    </div>
  );
}
