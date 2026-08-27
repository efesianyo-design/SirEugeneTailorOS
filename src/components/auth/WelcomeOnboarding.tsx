/**
 * TailorOS Welcome & Onboarding 3-Step Carousel
 * High-contrast mobile-first introductory presentation
 */

import React, { useState } from 'react';
import {
  Scissors,
  Layers,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Phone,
  MessageSquare,
  Crown,
  Ruler,
  TrendingUp,
  Store
} from 'lucide-react';

interface WelcomeOnboardingProps {
  onStartSignUp: () => void;
  onStartLogin: () => void;
  onExploreDemo: () => void;
}

export function WelcomeOnboarding({
  onStartSignUp,
  onStartLogin,
  onExploreDemo
}: WelcomeOnboardingProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      id: 'slide-1',
      badge: 'Bespoke Atelier Operating System',
      title: 'Welcome to TailorOS',
      description:
        'Streamline your bespoke tailoring business with powerful tools to manage Orders, Customers, Measurements, Inventory, Expenses, and Billing.',
      illustration: (
        <div className="relative w-full max-w-[280px] h-60 mx-auto flex items-center justify-center">
          {/* Decorative Glow */}
          <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/20 to-indigo-500/20 rounded-3xl blur-xl" />
          
          {/* Main Card */}
          <div className="relative bg-[#0F172A] border border-slate-700/80 rounded-2xl p-4 w-full shadow-2xl text-white">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 font-black">
                  <Scissors className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-xs text-white block">TailorOS Enterprise</span>
                  <span className="text-[10px] text-amber-300 font-mono">Bespoke Workflow</span>
                </div>
              </div>
              <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                Active Atelier
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-3 text-[11px]">
              <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700">
                <span className="text-slate-400 block text-[9px] font-semibold uppercase">Active Orders</span>
                <span className="text-amber-400 font-mono font-bold text-base">38 Bespoke</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700">
                <span className="text-slate-400 block text-[9px] font-semibold uppercase">Today Due</span>
                <span className="text-emerald-400 font-mono font-bold text-base">6 Deliveries</span>
              </div>
            </div>

            <div className="mt-3 p-2 bg-amber-500/10 border border-amber-500/20 rounded-lg flex items-center gap-2 text-[10px] text-amber-200">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Voice-to-Measurement & 7-Stage Kanban Ready</span>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'slide-2',
      badge: 'Workshop Productivity',
      title: 'Run Your Atelier Smarter',
      description:
        'Organize tailoring orders digitally to save time, boost workshop productivity, and deliver exceptional craftsmanship with zero lost tickets.',
      illustration: (
        <div className="relative w-full max-w-[280px] h-60 mx-auto flex items-center justify-center">
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/20 to-purple-500/20 rounded-3xl blur-xl" />
          
          <div className="relative bg-[#0F172A] border border-slate-700/80 rounded-2xl p-4 w-full shadow-2xl text-white space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-400" />
                7-Stage Production Kanban
              </span>
              <span className="text-[10px] text-indigo-300 font-mono">Real-Time</span>
            </div>

            {/* Kanban Mock Steps */}
            <div className="space-y-1.5 text-[10px]">
              <div className="p-2 rounded-lg bg-slate-800/90 border border-slate-700 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-blue-400" />
                  <span className="font-semibold text-slate-200">Pattern Drafting</span>
                </div>
                <span className="text-[9px] bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded font-mono">
                  Master Kojo
                </span>
              </div>

              <div className="p-2 rounded-lg bg-slate-800/90 border border-slate-700 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-amber-400" />
                  <span className="font-semibold text-slate-200">Basting & First Fitting</span>
                </div>
                <span className="text-[9px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded font-mono">
                  Today 15:00
                </span>
              </div>

              <div className="p-2 rounded-lg bg-slate-800/90 border border-emerald-500/30 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="font-semibold text-emerald-300">Ready for Pickup / VIP Trial</span>
                </div>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'slide-3',
      badge: 'Client Satisfaction & Growth',
      title: 'Delight Every Customer',
      description:
        'Provide faster fittings, punctual deliveries, automated WhatsApp updates, and a modern digital experience that turns first-time clients into VIPs.',
      illustration: (
        <div className="relative w-full max-w-[280px] h-60 mx-auto flex items-center justify-center">
          <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/20 to-amber-500/20 rounded-3xl blur-xl" />
          
          <div className="relative bg-[#0F172A] border border-slate-700/80 rounded-2xl p-4 w-full shadow-2xl text-white space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-200">WhatsApp Notification</span>
              </div>
              <span className="text-[10px] text-emerald-400 font-bold">Sent Just Now</span>
            </div>

            <div className="bg-slate-800/90 p-2.5 rounded-xl border border-slate-700 text-[11px] text-slate-300 space-y-1">
              <p className="text-slate-100 font-bold">Dear Hon. Kwabena Mensah,</p>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                Your 3-Piece Bespoke Tuxedo is ready for First Fitting Trial at SirEugeneStitches Airport Atelier.
              </p>
              <div className="pt-1.5 flex items-center justify-between text-[10px] text-amber-300 font-mono">
                <span>Fitting Code: #TRIAL-8921</span>
                <span>Balance: ₵2,000</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[10px] text-slate-400 px-1">
              <span className="flex items-center gap-1">
                <Crown className="w-3 h-3 text-amber-400" /> VIP Client Portal
              </span>
              <span className="text-emerald-400 font-semibold">100% Delivery Reliability</span>
            </div>
          </div>
        </div>
      )
    }
  ];

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide((prev) => prev + 1);
    } else {
      onStartSignUp();
    }
  };

  const handlePrev = () => {
    if (currentSlide > 0) {
      setCurrentSlide((prev) => prev - 1);
    }
  };

  const active = slides[currentSlide];

  return (
    <div className="min-h-screen w-full bg-[#0B1120] text-white flex flex-col justify-between p-4 sm:p-6 select-none">
      {/* 1. TOP BAR WITH SKIP & LOGO */}
      <div className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 font-black shadow-md border border-amber-300">
            <Scissors className="w-4 h-4 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-base font-black tracking-tight text-white flex items-center gap-1">
              <span>TailorOS</span>
              <span className="text-[10px] px-1.5 py-0.2 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded font-mono">
                v3.4
              </span>
            </h1>
          </div>
        </div>

        <button
          onClick={onStartLogin}
          className="text-xs font-bold text-slate-400 hover:text-amber-400 px-3 py-1.5 rounded-lg hover:bg-slate-800/60 transition-colors"
        >
          Skip Intro
        </button>
      </div>

      {/* 2. CAROUSEL CONTENT */}
      <div className="my-auto py-6 text-center max-w-sm mx-auto flex flex-col items-center">
        {/* Animated Illustration Container */}
        <div className="w-full mb-6 transition-all duration-300">
          {active.illustration}
        </div>

        {/* Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700/80 text-[11px] font-semibold text-amber-300 mb-3 shadow-inner">
          <Sparkles className="w-3 h-3 text-amber-400" />
          <span>{active.badge}</span>
        </div>

        {/* Title */}
        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mb-2.5">
          {active.title}
        </h2>

        {/* Description */}
        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-xs mx-auto">
          {active.description}
        </p>

        {/* Dot Pagination */}
        <div className="flex items-center justify-center gap-2 mt-6">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === currentSlide
                  ? 'w-8 bg-amber-400 shadow-md shadow-amber-500/30'
                  : 'w-2 bg-slate-700 hover:bg-slate-600'
              }`}
            />
          ))}
        </div>
      </div>

      {/* 3. BOTTOM ACTIONS & BUTTONS */}
      <div className="w-full max-w-sm mx-auto space-y-3 pb-4">
        {/* Primary Sign Up Button */}
        <button
          onClick={onStartSignUp}
          className="w-full py-3.5 px-4 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black rounded-2xl shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 text-sm transition-all active:scale-[0.98]"
        >
          <span>Sign Up with Mobile Number</span>
          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
        </button>

        {/* Secondary Log In Button */}
        <button
          onClick={onStartLogin}
          className="w-full py-3.5 px-4 bg-slate-800/90 hover:bg-slate-800 text-white font-bold rounded-2xl border border-slate-700 flex items-center justify-center gap-2 text-sm transition-all active:scale-[0.98]"
        >
          <span>Log In to Existing Atelier</span>
        </button>

        {/* Instant Demo Sandbox Access */}
        <div className="pt-2 text-center">
          <button
            onClick={onExploreDemo}
            className="text-[11px] font-semibold text-amber-400/90 hover:text-amber-300 underline underline-offset-4 decoration-amber-400/50 hover:decoration-amber-300 transition-all inline-flex items-center gap-1"
          >
            <span>Or explore pre-loaded demo atelier (SirEugeneStitches)</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
