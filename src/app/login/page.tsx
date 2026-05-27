'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { Dumbbell, Lock, Mail, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '@/components/Navbar';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, loading: authLoading, signInAsDemo } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && user) {
      router.replace('/dashboard');
    }
  }, [user, authLoading, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        toast.error(error.message || 'Failed to authenticate');
      } else {
        toast.success('Successfully logged in!');
        router.push('/dashboard');
      }
    } catch (err: any) {
      toast.error('An unexpected error occurred');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-rose-500/20 border-t-rose-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <main className="relative flex-1 flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500 border-[3.5px] border-slate-950 shadow-[3.5px_3.5px_0px_0px_#0f172a]">
              <Dumbbell className="h-7 w-7 text-white stroke-[2.5]" />
            </div>
            <h1 className="mt-6 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              FIT GYM
            </h1>
            <p className="mt-1 text-sm font-bold text-slate-500 uppercase tracking-wide">
              Client Management Console
            </p>
          </div>

          <div className="mt-8">
            <div className="brutal-panel p-8">
              <form onSubmit={handleLogin} className="space-y-6">
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Admin Email
                  </label>
                  <div className="relative mt-2">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                      <Mail className="h-5 w-5 text-slate-450" />
                    </div>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@gmail.com"
                      className="brutal-input w-full pl-11"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Password
                  </label>
                  <div className="relative mt-2">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                      <Lock className="h-5 w-5 text-slate-450" />
                    </div>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="brutal-input w-full pl-11"
                    />
                  </div>
                </div>

                <div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="brutal-btn-primary w-full py-3.5 text-sm gap-2 disabled:opacity-50"
                  >
                    {loading ? (
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    ) : (
                      <>
                        Sign In to Console
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>

                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t-2 border-slate-200"></div>
                  <span className="flex-shrink mx-4 text-slate-400 text-[10px] font-extrabold uppercase tracking-widest">Or</span>
                  <div className="flex-grow border-t-2 border-slate-200"></div>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={signInAsDemo}
                    className="brutal-btn-secondary w-full py-3 text-xs gap-2"
                  >
                    Explore as Guest (Demo Mode)
                  </button>
                </div>
              </form>
            </div>
            
            <div className="mt-6 rounded-2xl border-2 border-slate-950 bg-white p-4 text-center shadow-[3px_3px_0px_0px_#0f172a]">
              <p className="text-xs text-slate-650 leading-relaxed font-semibold">
                To configure access, run the schema script in Supabase, create an admin account in your Auth dashboard, and add your API credentials to <code className="text-rose-600 font-bold">.env.local</code>.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
