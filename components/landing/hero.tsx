"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Play } from "lucide-react";

// Water drop icon SVG component
function WaterDrop({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
    </svg>
  );
}

// Ripple icon SVG component
function RippleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className}>
      <circle cx="16" cy="16" r="4" />
      <circle cx="16" cy="16" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" />
    </svg>
  );
}

// Reflection icon 
function ReflectionIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className}>
      <path d="M16 4 L28 16 L16 28 L4 16 Z" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="16" cy="16" r="5" />
    </svg>
  );
}

export function Hero() {
  return (
    <section className="relative bg-[#f5f3ef] overflow-hidden">
      {/* Content */}
      <div className="relative z-10 pt-18 pb-20 px-6">
        <div className="max-w-7xl mx-auto flex flex-col items-center text-center">
          {/* Badge */}
          <div className="mb-12 inline-flex items-center gap-2 px-5 py-2.5 rounded-full border-2 border-slate-900 text-slate-900 font-mono text-xs uppercase tracking-wider">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-900 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-slate-900"></span>
            </span>
            <span>AI-POWERED SELF REFLECTION</span>
          </div>

          {/* Main Headline - CODA Style */}
          <h1 className="font-heading font-bold tracking-tight leading-tight text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl text-slate-900 mb-8">
            LIFE IMITATES LIFE
          </h1>

          {/* Tagline */}
          <p className="text-base md:text-lg lg:text-xl text-slate-600 max-w-3xl leading-relaxed mb-8">
            Your private AI journal for self-reflection. Discover patterns, gain insights,
            <br className="hidden md:block" />
            and understand your emotions over time.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 mb-16">
            <Button
              asChild
              size="lg"
              style={{ backgroundColor: '#0f172b' }}
              className="rounded-full hover:opacity-90 text-white px-8 py-6 text-base font-medium shadow-lg hover:shadow-xl transition-all"
            >
              <Link href="/signup" className="flex items-center gap-2">
                Get Started Free
                <ArrowRight className="w-5 h-5" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              style={{ borderColor: '#dce0e3' }}
              className="rounded-full border-2 text-slate-900 hover:bg-slate-100 px-8 py-6 text-base font-medium transition-all"
            >
              <Link href="#demo" className="flex items-center gap-2">
                <Play className="w-5 h-5" />
                Watch Demo
              </Link>
            </Button>
          </div>

          {/* App Demo Video/Screenshot - Similar to Kiro */}
          <div className="relative w-full max-w-6xl mt-8">
            {/* Glow effect behind */}
            <div className="absolute -inset-4 bg-gradient-to-r from-cyan-500/20 via-blue-500/20 to-purple-500/20 blur-3xl opacity-50 rounded-3xl" />
            
            {/* Main container */}
            <div className="relative rounded-2xl overflow-hidden border-4 border-slate-900/10 shadow-2xl bg-slate-900">
              {/* Browser chrome mockup */}
              <div className="bg-slate-800 px-4 py-3 flex items-center gap-2 border-b border-slate-700">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                </div>
                <div className="flex-1 mx-4">
                  <div className="bg-slate-700 rounded px-4 py-1.5 text-xs text-slate-400 font-mono">
                    app.reflectriver.com/dashboard
                  </div>
                </div>
              </div>

              {/* Video/Screenshot placeholder - Replace with actual video */}
              <div className="relative aspect-[16/9] min-h-[500px] md:min-h-[600px] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
                {/* Animated placeholder content showing app interface */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-full h-full p-8 space-y-6">
                    {/* Mock journal entry */}
                    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                          <svg className="w-6 h-6 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                          </svg>
                        </div>
                        <div>
                          <div className="text-white font-medium">Today's Journal Entry</div>
                          <div className="text-slate-400 text-sm">February 12, 2026</div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="h-3 bg-slate-700/50 rounded w-full animate-pulse" />
                        <div className="h-3 bg-slate-700/50 rounded w-5/6 animate-pulse delay-75" />
                        <div className="h-3 bg-slate-700/50 rounded w-4/6 animate-pulse delay-150" />
                      </div>
                    </div>

                    {/* Mock AI reflection */}
                    <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 backdrop-blur-sm rounded-xl p-6 border border-cyan-500/20">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-cyan-500 flex items-center justify-center flex-shrink-0">
                          <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M13 7H7v6h6V7z" />
                            <path fillRule="evenodd" d="M7 2a1 1 0 012 0v1h2V2a1 1 0 112 0v1h2a2 2 0 012 2v2h1a1 1 0 110 2h-1v2h1a1 1 0 110 2h-1v2a2 2 0 01-2 2h-2v1a1 1 0 11-2 0v-1H9v1a1 1 0 11-2 0v-1H5a2 2 0 01-2-2v-2H2a1 1 0 110-2h1V9H2a1 1 0 010-2h1V5a2 2 0 012-2h2V2zM5 5h10v10H5V5z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="flex-1 space-y-2">
                          <div className="text-cyan-300 font-medium text-sm">AI Reflection</div>
                          <div className="space-y-2">
                            <div className="h-2 bg-cyan-500/20 rounded w-full animate-pulse" />
                            <div className="h-2 bg-cyan-500/20 rounded w-4/5 animate-pulse delay-75" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Subtle shimmer effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

