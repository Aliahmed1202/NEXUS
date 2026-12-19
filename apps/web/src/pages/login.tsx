import { AuthTokensResponse, UserProfile } from '@nexus/api-contracts';
import { ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import React, { useState } from 'react';
import { apiFetch } from '../lib/api';
import { useAuthStore } from '../store/auth.store';

export default function LoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'register') {
        await apiFetch<UserProfile>('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ email, password, fullName }),
        });
      }
      const tokens = await apiFetch<AuthTokensResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setSession(tokens.accessToken, tokens.user);
      void router.push('/');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-nexus-bg px-4">
      <div className="w-full max-w-md rounded-xl border border-nexus-border bg-nexus-surface p-8 shadow-2xl">
        <div className="mb-6 flex items-center gap-3">
          <ShieldCheck className="h-8 w-8 text-nexus-primary" />
          <div>
            <h1 className="text-xl font-bold text-nexus-text">NEXUS Command Center</h1>
            <p className="text-xs text-nexus-muted">CS425 Service-Oriented Crisis Platform</p>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 rounded-lg border border-nexus-border bg-nexus-bg p-1 text-xs">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`rounded py-2 font-medium ${mode === 'login' ? 'bg-nexus-primary text-nexus-bg' : 'text-nexus-muted'}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`rounded py-2 font-medium ${mode === 'register' ? 'bg-nexus-primary text-nexus-bg' : 'text-nexus-muted'}`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-md border border-nexus-critical/50 bg-nexus-critical/10 p-3 text-xs text-nexus-critical">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="mb-1 block text-xs text-nexus-muted">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Alex Mercer"
                className="w-full rounded-md border border-nexus-border bg-nexus-bg px-3 py-2 text-sm text-nexus-text focus:border-nexus-primary focus:outline-none"
              />
            </div>
          )}
          <div>
            <label className="mb-1 block text-xs text-nexus-muted">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="operator@nexus.city"
              className="w-full rounded-md border border-nexus-border bg-nexus-bg px-3 py-2 text-sm text-nexus-text focus:border-nexus-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-nexus-muted">Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-md border border-nexus-border bg-nexus-bg px-3 py-2 text-sm text-nexus-text focus:border-nexus-primary focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-nexus-primary py-2.5 text-sm font-semibold text-nexus-bg hover:opacity-90 disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : mode === 'login' ? 'Sign In' : 'Create Account & Sign In'}
          </button>
        </form>

        <div className="mt-6 border-t border-nexus-border pt-4 text-center text-xs text-nexus-muted">
          <Link href="/system/rendering-lab" className="text-nexus-primary hover:underline">
            Explore Public Rendering Lab & Guides →
          </Link>
        </div>
      </div>
    </div>
  );
}
