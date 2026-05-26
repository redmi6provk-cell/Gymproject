'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Dumbbell, Menu, X, ArrowRight } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuth();

  const navLinks = [
    { name: 'Features', href: '/#features' },
    { name: 'Hours', href: '/#hours' },
    { name: 'Contact', href: '/#contact' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/85 backdrop-blur-md shadow-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 sm:px-8">
          
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-[0_4px_10px_rgba(16,185,129,0.15)]">
              <Dumbbell className="h-5 w-5 text-white stroke-[2.5]" />
            </div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
              FIT GYM
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-500">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                href={link.href} 
                className="hover:text-slate-900 transition-colors duration-150"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Desktop CTA Button */}
          <div className="hidden md:flex items-center">
            {user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-bold text-white transition-all shadow-sm shadow-slate-900/10 hover:shadow-md"
              >
                Go to Dashboard
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-bold text-white transition-all shadow-sm shadow-slate-900/10 hover:shadow-md"
              >
                Admin Console
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          {/* Mobile hamburger menu toggle */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition focus:outline-none cursor-pointer"
              aria-label="Open mobile menu"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>

        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* Drawer Backdrop */}
          <div 
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Drawer Body */}
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white border-r border-slate-200 pt-5 pb-4 animate-slide-in">
            {/* Close Button Inside Drawer */}
            <div className="absolute top-4 right-4">
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
                aria-label="Close mobile menu"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Logo in Mobile Drawer */}
            <div className="flex items-center px-6 gap-3 mb-8">
              <Link 
                href="/" 
                className="flex items-center gap-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600">
                  <Dumbbell className="h-4.5 w-4.5 text-white stroke-[2.5]" />
                </div>
                <span className="text-lg font-bold text-slate-900 tracking-tight">FIT GYM</span>
              </Link>
            </div>

            {/* Links in Mobile Drawer */}
            <nav className="flex-1 px-4 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center px-4 py-3 text-base font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-xl transition-all duration-150"
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            {/* CTA Button in Mobile Drawer Footer */}
            <div className="flex-shrink-0 p-4 border-t border-slate-100 bg-slate-50/50">
              {user ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full justify-center rounded-xl bg-slate-900 hover:bg-slate-800 py-3 text-sm font-bold text-white transition duration-150 flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  Go to Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full justify-center rounded-xl bg-slate-900 hover:bg-slate-800 py-3 text-sm font-bold text-white transition duration-150 flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  Admin Console
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>

          </div>
        </div>
      )}
    </>
  );
}
