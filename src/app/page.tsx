'use client';

import React from 'react';
import Link from 'next/link';
import { Shield, Compass, Calendar, ArrowRight, Sparkles } from 'lucide-react';
import Navbar from '@/components/Navbar';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 selection:bg-rose-500/10 selection:text-rose-700">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-28">
        <div className="mx-auto max-w-7xl px-6 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Text Content */}
          <div className="lg:col-span-5 space-y-6 text-center lg:text-left">
            <span className="brutal-badge bg-rose-500 text-white text-[10px] px-3 py-1.5 gap-1.5">
              <Sparkles className="h-3 w-3 text-white fill-white" /> Premium Coaching Card
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-950 leading-tight">
              Transform Your <br />
              <span className="text-rose-600 font-black">
                Body & Mind
              </span>
            </h1>
            <p className="text-slate-700 text-sm sm:text-base leading-relaxed max-w-lg mx-auto lg:mx-0 font-medium">
              Welcome to FIT GYM. We provide personalized administrative tracking, structured workout sheets, customized macros target planners, and progress reviews.
            </p>
            <div className="pt-4 flex flex-col sm:flex-row justify-center lg:justify-start gap-4">
              <Link
                href="/login"
                className="brutal-btn-primary px-6 py-3.5 text-sm gap-2"
              >
                Sign In to Console
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#features"
                className="brutal-btn-secondary px-6 py-3.5 text-sm"
              >
                Learn More
              </a>
            </div>
          </div>

          {/* Hero Image */}
          <div className="lg:col-span-7 relative group">
            <div className="overflow-hidden rounded-3xl border-[3px] border-slate-950 bg-white p-2 shadow-[6px_6px_0px_0px_#0f172a]">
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
      <section id="features" className="py-20 border-t-[3px] border-slate-950 bg-slate-100/50">
        <div className="mx-auto max-w-7xl px-6 sm:px-8 space-y-12">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-950">Why Train With Us?</h2>
            <p className="text-slate-600 text-sm font-semibold">Professional coaching workflows tailored to your biology</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            <div className="brutal-card p-6 space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100 border-[2.5px] border-slate-950 text-slate-950 shadow-[2px_2px_0px_0px_#0f172a]">
                <Shield className="h-6 w-6 text-rose-600 stroke-[2.5]" />
              </div>
              <h3 className="text-lg font-bold text-slate-950">Personalized Workouts</h3>
              <p className="text-xs text-slate-750 font-medium leading-relaxed">
                Routines created and fine-tuned daily by our training leads.
              </p>
            </div>

            <div className="brutal-card p-6 space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100 border-[2.5px] border-slate-950 text-slate-950 shadow-[2px_2px_0px_0px_#0f172a]">
                <Compass className="h-6 w-6 text-rose-600 stroke-[2.5]" />
              </div>
              <h3 className="text-lg font-bold text-slate-950">Guided Nutrition</h3>
              <p className="text-xs text-slate-750 font-medium leading-relaxed">
                Flexible macro targets matching calorie and protein requirements.
              </p>
            </div>

            <div className="brutal-card p-6 space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100 border-[2.5px] border-slate-950 text-slate-950 shadow-[2px_2px_0px_0px_#0f172a]">
                <Calendar className="h-6 w-6 text-rose-600 stroke-[2.5]" />
              </div>
              <h3 className="text-lg font-bold text-slate-950">Progress Loggers</h3>
              <p className="text-xs text-slate-750 font-medium leading-relaxed">
                Bi-weekly chest, arms, thighs, waist, and body weight logs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Info Section */}
      <section id="hours" className="py-20 border-t-[3px] border-slate-950 bg-white">
        <div className="mx-auto max-w-7xl px-6 sm:px-8 grid grid-cols-1 md:grid-cols-2 gap-12">
          
          {/* Hours Card */}
          <div className="brutal-panel p-8 space-y-4">
            <h3 className="text-xl font-extrabold text-slate-950">Opening Hours</h3>
            <div className="space-y-3 text-sm text-slate-750 font-semibold">
              <div className="flex justify-between pb-2 border-b-2 border-slate-100">
                <span>Monday - Friday</span>
                <span className="text-slate-950 font-bold">05:00 AM - 10:00 PM</span>
              </div>
              <div className="flex justify-between pb-2 border-b-2 border-slate-100">
                <span>Saturday</span>
                <span className="text-slate-950 font-bold">06:00 AM - 08:00 PM</span>
              </div>
              <div className="flex justify-between">
                <span>Sunday</span>
                <span className="text-rose-600 font-extrabold">Closed (Rest Day)</span>
              </div>
            </div>
          </div>

          {/* Contact Card */}
          <div id="contact" className="brutal-panel p-8 space-y-4">
            <h3 className="text-xl font-extrabold text-slate-950">Our Location</h3>
            <p className="text-sm text-slate-750 font-semibold leading-relaxed">
              02 gym badalpur<br />
              Thane, Maharashtra 421504
            </p>
            <div className="pt-2 text-xs text-slate-500 font-semibold">
              Contact Admin: +91 98765 99999 | info@fitgym.com
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
