'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
  signInAsDemo: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  signOut: async () => {},
  signInAsDemo: () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check if running in demo mode
    const isDemo = typeof window !== 'undefined' && localStorage.getItem('demo-mode') === 'true';
    if (isDemo) {
      const mockUser = {
        id: 'demo-admin-id',
        email: 'admin@auragym.com',
        role: 'authenticated',
      } as User;
      setUser(mockUser);
      setSession({ user: mockUser, access_token: 'demo-token' } as Session);
      setLoading(false);
      return;
    }

    // Get initial session
    const getInitialSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setSession(session);
        setUser(session?.user ?? null);
      } catch (error) {
        console.error('Error fetching initial session:', error);
      } finally {
        setLoading(false);
      }
    };

    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        // If we are in demo mode, ignore Supabase auth state triggers
        const isDemoActive = typeof window !== 'undefined' && localStorage.getItem('demo-mode') === 'true';
        if (isDemoActive) return;

        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
        
        if (!session) {
          router.push('/login');
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  const signInAsDemo = () => {
    const mockUser = {
      id: 'demo-admin-id',
      email: 'admin@auragym.com',
      role: 'authenticated',
    } as User;
    localStorage.setItem('demo-mode', 'true');
    setUser(mockUser);
    setSession({ user: mockUser, access_token: 'demo-token' } as Session);
    router.push('/dashboard');
  };

  const signOut = async () => {
    localStorage.removeItem('demo-mode');
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error('Error signing out of Supabase:', error);
    }
    setUser(null);
    setSession(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signOut, signInAsDemo }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
