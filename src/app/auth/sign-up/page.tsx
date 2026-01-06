'use client';

import React, { Suspense, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import api from '@/lib/apiClient';
import Link from 'next/link';

export default function SignUpPage() {
  return (
    <Suspense fallback={null}>
      <SignUpInner />
    </Suspense>
  );
}

function SignUpInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [inviteToken, setInviteToken] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
    const inv = sp.get('invite') || undefined;
    if (inv) setInviteToken(inv);
  }, [sp]);

  function passwordStrength(pw: string) {
    const checks = {
      length: pw.length >= 8,
      lower: /[a-z]/.test(pw),
      upper: /[A-Z]/.test(pw),
      number: /\d/.test(pw),
      symbol: /[^A-Za-z0-9]/.test(pw),
    };
    const passed = Object.values(checks).filter(Boolean).length;
    const score = Math.min(4, Math.floor((passed / 5) * 4)); // 0..4
    let label = 'Foarte slab';
    if (score === 1) label = 'Slab';
    if (score === 2) label = 'Mediu';
    if (score === 3) label = 'Bun';
    if (score === 4) label = 'Puternic';
    return { score, checks, label };
  }

  function isBasicValid(): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const hasLetter = /[A-Za-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    return emailRegex.test(email) && password.length >= 8 && hasLetter && hasNumber;
  }

  function validate(): boolean {
    const errs: Record<string, string> = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) errs.email = 'Introdu un email valid';
    // Password rules: 8+ chars, at least letter and number
    if (password.length < 8) {
      errs.password = 'Parola trebuie să aibă minim 8 caractere';
    } else {
      const hasLetter = /[A-Za-z]/.test(password);
      const hasNumber = /[0-9]/.test(password);
      if (!hasLetter || !hasNumber) errs.password = 'Parola trebuie să conțină litere și cifre';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  // Google Sign-In (Google Identity Services)
  async function ensureGisLoaded(): Promise<void> {
    if (typeof window === 'undefined') return;
    if ((window as any).google?.accounts?.id) return;
    await new Promise<void>((resolve, reject) => {
      const ex = document.getElementById('google-identity-script');
      if (ex) {
        ex.addEventListener('load', () => resolve());
        // If already loaded, resolve right away
        if ((window as any).google?.accounts?.id) resolve();
        return;
      }
      const s = document.createElement('script');
      s.id = 'google-identity-script';
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.defer = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('Nu s-a putut încărca Google Identity Services'));
      document.head.appendChild(s);
    });
  }

  async function handleGoogle() {
    setError(null);
    setGoogleLoading(true);
    try {
      await ensureGisLoaded();
      const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
      if (!clientId) throw new Error('Lipsește NEXT_PUBLIC_GOOGLE_CLIENT_ID din configurație');
      await new Promise<void>((resolve, reject) => {
        try {
          (window as any).google.accounts.id.initialize({
            client_id: clientId,
            callback: async (resp: any) => {
              try {
                const cred = resp?.credential;
                if (!cred) throw new Error('Nu am primit credential de la Google');
                await api.googleLogin({ credential: cred });
                router.replace('/auth/select-modules');
                resolve();
              } catch (e) {
                reject(e);
              }
            },
            // It is okay to use One Tap prompt here. For now, we trigger on demand.
            ux_mode: 'popup',
          });
          (window as any).google.accounts.id.prompt((notification: any) => {
            // If the user closes the prompt or there is an error, handle gracefully
            const dismissed = notification?.isNotDisplayed() || notification?.isSkippedMoment() || notification?.isDismissedMoment?.();
            if (dismissed) {
              reject(new Error('Fluxul Google a fost închis sau indisponibil'));
            }
          });
        } catch (e) {
          reject(e);
        }
      });
    } catch (e: any) {
      setError(e?.message || 'Autentificare Google eșuată');
    } finally {
      setGoogleLoading(false);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    if (!validate()) {
      setLoading(false);
      return;
    }
    try {
      await api.register({ email, password, inviteToken });
      // Send user to module selection after sign-up
      router.replace('/auth/select-modules');
    } catch (err: any) {
      // Map common API errors if possible
      const msg = err?.message || 'Înregistrare eșuată';
      if (typeof msg === 'string' && /email/i.test(msg)) {
        setFieldErrors((prev) => ({ ...prev, email: msg }));
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  if (!mounted) return null;

  return (
    <div className="min-h-[70vh] flex items-center justify-center py-8">
      <div className="w-full max-w-md rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-gray-900">Creează cont</h1>
        <p className="text-sm text-gray-600 mt-1">Intră rapid: doar email și parolă. Poți completa numele mai târziu.</p>

        {inviteToken && (
          <div className="mt-3 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded p-2">
            Invitație detectată: {inviteToken}
          </div>
        )}

        {error && (
          <div className="mt-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded p-2" role="alert" aria-live="polite">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4 mt-4" noValidate>
          <div>
            <label htmlFor="email" className="block text-sm text-gray-700 mb-1">Email</label>
            <input
              id="email"
              className={`form-control w-full ${fieldErrors.email ? 'ring-1 ring-rose-500' : ''}`}
              type="email"
              value={email}
              onChange={(e)=>setEmail(e.target.value)}
              aria-invalid={!!fieldErrors.email}
              aria-describedby={fieldErrors.email ? 'email-error' : undefined}
              required
            />
            {fieldErrors.email && <p id="email-error" className="mt-1 text-xs text-rose-600">{fieldErrors.email}</p>}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm text-gray-700 mb-1">Parolă</label>
            <div className="relative">
              <input
                id="password"
                className={`form-control w-full pr-10 ${fieldErrors.password ? 'ring-1 ring-rose-500' : ''}`}
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e)=>setPassword(e.target.value)}
                minLength={8}
                aria-invalid={!!fieldErrors.password}
                aria-describedby={fieldErrors.password ? 'password-error' : 'password-hint'}
                required
              />
              <button type="button" onClick={()=>setShowPassword((s)=>!s)} className="absolute inset-y-0 right-0 px-3 text-sm text-gray-600 hover:text-gray-900">
                {showPassword ? 'Ascunde' : 'Afișează'}
              </button>
            </div>
            <div id="password-hint" className="text-xs text-gray-500 mt-1">Minim 8 caractere, include litere și cifre</div>
            {/* Strength meter */}
            {password && (
              (()=>{
                const s = passwordStrength(password);
                const colors = ['bg-rose-400','bg-orange-400','bg-yellow-400','bg-emerald-400','bg-green-500'];
                const bars = [0,1,2,3].map(i=> (
                  <div key={i} className={`h-1 rounded ${i < s.score ? colors[s.score] : 'bg-gray-200'}`}></div>
                ));
                return (
                  <div className="mt-2">
                    <div className="grid grid-cols-4 gap-1">{bars}</div>
                    <div className="text-xs text-gray-600 mt-1">Putere parolă: {s.label}</div>
                  </div>
                );
              })()
            )}
            {fieldErrors.password && <p id="password-error" className="mt-1 text-xs text-rose-600">{fieldErrors.password}</p>}
          </div>


          <div className="flex flex-col gap-2 mt-2">
            <button
              disabled={loading || !isBasicValid()}
              className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded bg-blue-600 text-white disabled:opacity-50 w-full"
            >
              {loading && (
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="4" fill="none" opacity="0.25"/>
                  <path d="M22 12a10 10 0 0 1-10 10" stroke="white" strokeWidth="4" fill="none"/>
                </svg>
              )}
              {loading ? 'Se creează…' : 'Creează cont'}
            </button>

            <div className="text-center text-sm text-gray-600">sau</div>

            <button
              type="button"
              className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded border border-gray-300 text-gray-800 hover:bg-gray-50 w-full disabled:opacity-50"
              onClick={handleGoogle}
              disabled={googleLoading}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="h-5 w-5" aria-hidden>
                <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.563 32.91 29.222 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.153 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.651-.389-3.917z"/>
                <path fill="#FF3D00" d="M6.306 14.691l6.571 4.814C14.61 16.108 18.944 13 24 13c3.059 0 5.842 1.153 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"/>
                <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.203l-6.191-5.238C29.243 35.091 26.715 36 24 36c-5.198 0-9.525-3.064-11.292-7.441l-6.524 5.022C9.5 39.556 16.227 44 24 44z"/>
                <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-1.133 3.266-3.67 5.858-6.694 7.039l6.191 5.238C37.894 38.39 44 33.846 44 24c0-1.341-.138-2.651-.389-3.917z"/>
              </svg>
              {googleLoading ? 'Se deschide Google…' : 'Continuă cu Google'}
            </button>
          </div>

          <div className="text-sm text-gray-600 mt-4 text-center">
            Ai deja cont? <Link className="text-blue-600" href="/auth/sign-in">Intră în cont</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
