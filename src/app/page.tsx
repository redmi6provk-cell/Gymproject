'use client';

import React from 'react';
import Link from 'next/link';
import { Shield, Compass, Calendar, ArrowRight, Sparkles } from 'lucide-react';
import Navbar from '@/components/Navbar';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 selection:bg-emerald-500/10 selection:text-emerald-700">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-28">
        <div className="mx-auto max-w-7xl px-6 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Text Content */}
          <div className="lg:col-span-5 space-y-6 text-center lg:text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-700 border border-emerald-500/20">
              <Sparkles className="h-3 w-3" /> Premium Coaching Card
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Transform Your <br />
              <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Body & Mind
              </span>
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-lg mx-auto lg:mx-0">
              Welcome to FIT GYM. We provide personalized administrative tracking, structured workout sheets, customized macros target planners, and progress reviews.
            </p>
            <div className="pt-4 flex flex-col sm:flex-row justify-center lg:justify-start gap-4">
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-3 text-sm font-bold text-zinc-950 transition-all hover:from-emerald-400 hover:to-teal-500 shadow-lg shadow-emerald-500/10"
              >
                Sign In to Console
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition shadow-sm"
              >
                Learn More
              </a>
            </div>
          </div>

          {/* Hero Image */}
          <div className="lg:col-span-7 relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-teal-500/5 rounded-3xl blur-2xl -z-10" />
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-2 shadow-xl">
              <img
                src="/gym-bg.jpg"
                alt="FIT GYM Facility"
                className="w-full h-auto object-cover aspect-[16/9] md:aspect-[1.6] rounded-2xl group-hover:scale-[1.01] transition-transform duration-500"
              />
            </div>
          </div>

        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 border-t border-slate-200/60 bg-slate-100/30">
        <div className="mx-auto max-w-7xl px-6 sm:px-8 space-y-12">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">Why Train With Us?</h2>
            <p className="text-slate-500 text-sm">Professional coaching workflows tailored to your biology</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            <div className="glass-card rounded-2xl p-6 border border-slate-200/80 bg-white space-y-4 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                <Shield className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Personalized Workouts</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Routines created and fine-tuned daily by our training leads.
              </p>
            </div>

            <div className="glass-card rounded-2xl p-6 border border-slate-200/80 bg-white space-y-4 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600">
                <Compass className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Guided Nutrition</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Flexible macro targets matching calorie and protein requirements.
              </p>
            </div>

            <div className="glass-card rounded-2xl p-6 border border-slate-200/80 bg-white space-y-4 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
                <Calendar className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Progress Loggers</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Bi-weekly chest, arms, thighs, waist, and body weight logs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Info Section */}
      <section id="hours" className="py-20 border-t border-slate-200/60 bg-white">
        <div className="mx-auto max-w-7xl px-6 sm:px-8 grid grid-cols-1 md:grid-cols-2 gap-12">
          
          {/* Hours Card */}
          <div className="glass-panel rounded-2xl p-8 border border-slate-200 space-y-4 bg-slate-50/50">
            <h3 className="text-xl font-bold text-slate-900">Opening Hours</h3>
            <div className="space-y-3 text-sm text-slate-600">
              <div className="flex justify-between pb-2 border-b border-slate-200">
                <span>Monday - Friday</span>
                <span className="text-slate-950 font-semibold">05:00 AM - 10:00 PM</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-slate-200">
                <span>Saturday</span>
                <span className="text-slate-950 font-semibold">06:00 AM - 08:00 PM</span>
              </div>
              <div className="flex justify-between">
                <span>Sunday</span>
                <span className="text-emerald-600 font-bold">Closed (Rest Day)</span>
              </div>
            </div>
          </div>

          {/* Contact Card */}
          <div id="contact" className="glass-panel rounded-2xl p-8 border border-slate-200 space-y-4 bg-slate-50/50">
            <h3 className="text-xl font-bold text-slate-900">Our Location</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              02 gym badalpur<br />
              Thane, Maharashtra 421504
            </p>
            <div className="pt-2 text-xs text-slate-500">
              Contact Admin: +91 98765 99999 | info@fitgym.com
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
