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
        <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r-[3px] border-slate-950 bg-white">
          <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto">
            {/* Logo */}
            <Link href="/" className="flex items-center flex-shrink-0 px-6 gap-3 mb-8 hover:opacity-90 transition-opacity">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-500 border-2 border-slate-950 shadow-[2px_2px_0px_0px_#0f172a]">
                <Dumbbell className="h-5 w-5 text-white stroke-[2.5]" />
              </div>
              <span className="text-xl font-black tracking-tight text-slate-950">
                FIT GYM
              </span>
            </Link>

            {/* Navigation links */}
            <nav className="flex-1 px-4 space-y-3">
              {navigation.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`group flex items-center px-4 py-3 text-sm font-extrabold rounded-xl transition-all border-[3px] ${
                      isActive
                        ? 'bg-rose-50 text-rose-700 border-slate-950 shadow-[3px_3px_0px_0px_#0f172a]'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent'
                    }`}
                  >
                    <item.icon
                      className={`mr-3 h-5 w-5 flex-shrink-0 transition-colors ${
                        isActive ? 'text-rose-700' : 'text-slate-400 group-hover:text-slate-650'
                      }`}
                    />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* User profile & Logout footer */}
          <div className="flex-shrink-0 flex border-t-[3px] border-slate-950 p-4 bg-slate-55">
            <div className="flex items-center w-full justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-700 border-2 border-slate-950 shadow-[1.5px_1.5px_0px_0px_#000]">
                  <UserIcon className="h-5 w-5" />
                </div>
                <div className="ml-1 overflow-hidden">
                  <p className="text-xs font-black text-slate-900 truncate max-w-[110px]">
                    {user?.email?.split('@')[0] || 'Admin'}
                  </p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider truncate max-w-[110px]">
                    Gym Trainer
                  </p>
                </div>
              </div>
              <button
                onClick={handleSignOut}
                className="p-2 rounded-xl text-slate-900 border-2 border-slate-950 bg-white hover:bg-rose-55 hover:text-rose-600 shadow-[2px_2px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_#000] transition-all cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between h-16 px-4 border-b-[3px] border-slate-950 bg-white fixed top-0 left-0 right-0 z-30">
          <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500 border-2 border-slate-950">
              <Dumbbell className="h-4.5 w-4.5 text-white stroke-[2.5]" />
            </div>
            <span className="text-lg font-black text-slate-950 tracking-tight">FIT GYM</span>
          </Link>
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-xl text-slate-900 border-2 border-slate-950 bg-white hover:bg-rose-50 shadow-[2px_2px_0px_0px_#000] transition cursor-pointer"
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
            <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white border-r-[3px] border-slate-950 pt-5 pb-4">
              <div className="absolute top-4 right-4">
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-xl text-slate-900 border-2 border-slate-950 bg-white hover:bg-rose-50 shadow-[2px_2px_0px_0px_#000] transition cursor-pointer"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Logo */}
              <Link href="/" className="flex items-center flex-shrink-0 px-6 gap-3 mb-8 hover:opacity-90 transition-opacity">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500 border-2 border-slate-950">
                  <Dumbbell className="h-5 w-5 text-white stroke-[2.5]" />
                </div>
                <span className="text-xl font-black text-slate-950">FIT GYM</span>
              </Link>

              {/* Navigation */}
              <nav className="flex-1 px-4 space-y-3">
                {navigation.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center px-4 py-3 text-base font-extrabold rounded-xl border-[3px] ${
                        isActive
                          ? 'bg-rose-50 text-rose-700 border-slate-950 shadow-[3px_3px_0px_0px_#0f172a]'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent'
                      }`}
                    >
                      <item.icon className="mr-4 h-6 w-6 flex-shrink-0 text-rose-600" />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>

              {/* Footer inside mobile menu */}
              <div className="flex-shrink-0 flex border-t-[3px] border-slate-950 p-4 bg-slate-50">
                <div className="flex items-center w-full justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-700 border-2 border-slate-950 shadow-[1.5px_1.5px_0px_0px_#000]">
                      <UserIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-slate-900">
                        {user?.email?.split('@')[0] || 'Admin'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleSignOut();
                    }}
                    className="p-2 rounded-xl text-slate-900 border-2 border-slate-950 bg-white hover:bg-rose-50 hover:text-rose-600 shadow-[2px_2px_0px_0px_#000] cursor-pointer"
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
