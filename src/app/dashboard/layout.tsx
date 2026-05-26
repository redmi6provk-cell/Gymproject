'use client';

import React, { useState } from 'react';
import AdminGuard from '@/components/AdminGuard';
import { useAuth } from '@/lib/AuthContext';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  LogOut, 
  Menu, 
  X, 
  Dumbbell,
  User as UserIcon
} from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { signOut, user } = useAuth();
  const pathname = usePathname();

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Clients', href: '/dashboard/clients', icon: Users },
  ];

  const handleSignOut = async () => {
    if (confirm('Are you sure you want to sign out?')) {
      await signOut();
    }
  };

  return (
    <AdminGuard>
      <div className="flex min-h-screen bg-slate-50 text-slate-800">
        {/* Sidebar for Desktop */}
        <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-slate-200/80 bg-white shadow-sm">
          <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto">
            {/* Logo */}
            <Link href="/" className="flex items-center flex-shrink-0 px-6 gap-3 mb-8 hover:opacity-90 transition-opacity">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-[0_4px_10px_rgba(16,185,129,0.15)]">
                <Dumbbell className="h-5 w-5 text-white stroke-[2.5]" />
              </div>
              <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                FIT GYM
              </span>
            </Link>

            {/* Navigation links */}
            <nav className="flex-1 px-4 space-y-1">
              {navigation.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`group flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-700 border-l-2 border-emerald-600 shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <item.icon
                      className={`mr-3 h-5 w-5 flex-shrink-0 transition-colors ${
                        isActive ? 'text-emerald-700' : 'text-slate-400 group-hover:text-slate-600'
                      }`}
                    />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* User profile & Logout footer */}
          <div className="flex-shrink-0 flex border-t border-slate-200 p-4 bg-slate-50/50">
            <div className="flex items-center w-full justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 border border-slate-200">
                  <UserIcon className="h-5 w-5" />
                </div>
                <div className="ml-1 overflow-hidden">
                  <p className="text-xs font-bold text-slate-800 truncate max-w-[120px]">
                    {user?.email?.split('@')[0] || 'Admin'}
                  </p>
                  <p className="text-[10px] text-slate-400 font-semibold truncate max-w-[120px]">
                    Gym Trainer
                  </p>
                </div>
              </div>
              <button
                onClick={handleSignOut}
                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between h-16 px-4 border-b border-slate-200/80 bg-white fixed top-0 left-0 right-0 z-30 shadow-sm">
          <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600">
              <Dumbbell className="h-4 w-4 text-white stroke-[2.5]" />
            </div>
            <span className="text-lg font-bold text-slate-900 tracking-tight">FIT GYM</span>
          </Link>
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 focus:outline-none cursor-pointer"
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>

        {/* Mobile menu drawer overlay */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 flex md:hidden">
            {/* Backdrop */}
            <div 
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300"
              onClick={() => setMobileMenuOpen(false)}
            />

            {/* Menu contents */}
            <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white border-r border-slate-200 pt-5 pb-4">
              <div className="absolute top-0 right-0 -mr-12 pt-2">
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none"
                >
                  <X className="h-6 w-6 text-white" />
                </button>
              </div>

              {/* Logo */}
              <Link href="/" className="flex items-center flex-shrink-0 px-6 gap-3 mb-8 hover:opacity-90 transition-opacity">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600">
                  <Dumbbell className="h-5 w-5 text-white stroke-[2.5]" />
                </div>
                <span className="text-xl font-bold text-slate-900">FIT GYM</span>
              </Link>

              {/* Navigation */}
              <nav className="flex-1 px-4 space-y-1">
                {navigation.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center px-4 py-3 text-base font-semibold rounded-xl ${
                        isActive
                          ? 'bg-emerald-50 text-emerald-700 border-l-2 border-emerald-600'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <item.icon className="mr-4 h-6 w-6 flex-shrink-0 text-emerald-600" />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>

              {/* Footer inside mobile menu */}
              <div className="flex-shrink-0 flex border-t border-slate-200 p-4 bg-slate-50/50">
                <div className="flex items-center w-full justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 border border-slate-200">
                      <UserIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        {user?.email?.split('@')[0] || 'Admin'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleSignOut();
                    }}
                    className="p-2 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex flex-col flex-1 md:pl-64 pt-16 md:pt-0">
          <main className="flex-grow p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
            {children}
          </main>
        </div>
      </div>
    </AdminGuard>
  );
}
