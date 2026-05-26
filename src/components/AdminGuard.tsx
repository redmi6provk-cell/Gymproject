'use client';

import React, { useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { useRouter } from 'next/navigation';

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-550 bg-slate-50">
        <div className="relative flex flex-col items-center">
          {/* Pulsing ring */}
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-emerald-500/10 border-t-emerald-600"></div>
          <span className="mt-4 text-sm font-semibold tracking-wider text-slate-500">
            Securing Session...
          </span>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect via useEffect
  }

  return <>{children}</>;
}
