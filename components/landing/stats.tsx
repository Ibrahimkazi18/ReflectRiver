"use client";

import { useEffect, useState, useRef } from "react";

interface Stat {
  value: string;
  label: string;
}

const stats: Stat[] = [
  { value: "100K+", label: "Journal Entries Written" },
  { value: "50K+", label: "Reflections Generated" },
  { value: "95%", label: "User Satisfaction" },
  { value: "24/7", label: "Always Available" },
];

function AnimatedNumber({ value, inView }: { value: string; inView: boolean }) {
  const [displayValue, setDisplayValue] = useState("0");

  useEffect(() => {
    if (!inView) return;

    // Check if it's a pure number or has suffix
    const numericMatch = value.match(/^(\d+)/);
    if (!numericMatch) {
      setDisplayValue(value);
      return;
    }

    const targetNum = parseInt(numericMatch[1]);
    const suffix = value.replace(/^\d+/, "");
    const duration = 2000;
    const steps = 60;
    const stepValue = targetNum / steps;
    let current = 0;
    let step = 0;

    const interval = setInterval(() => {
      step++;
      current = Math.min(Math.round(stepValue * step), targetNum);
      setDisplayValue(current + suffix);

      if (step >= steps) {
        clearInterval(interval);
        setDisplayValue(value);
      }
    }, duration / steps);

    return () => clearInterval(interval);
  }, [value, inView]);

  return <span>{displayValue}</span>;
}

export function Stats() {
  const [inView, setInView] = useState(false);
  const [currentStat, setCurrentStat] = useState(0);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
        }
      },
      { threshold: 0.3 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Auto-rotate stats
  useEffect(() => {
    if (!inView) return;
    const interval = setInterval(() => {
      setCurrentStat((prev) => (prev + 1) % stats.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [inView]);

  return (
    <section
      ref={sectionRef}
      className="py-32 px-6 bg-[#f5f3ef] relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-16">
          <span className="text-mono-caps text-slate-500">
            {String(currentStat + 1).padStart(2, "0")} / {String(stats.length).padStart(2, "0")}
          </span>
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-slate-300 text-slate-700 text-mono-caps">
            <span>THE NUMBERS SPEAK FOR THEMSELVES</span>
          </div>
        </div>

        {/* Main Stat Display with Arc */}
        <div className="relative flex items-center justify-center min-h-[400px]">
          {/* Dashed Arc */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <svg
              viewBox="0 0 500 300"
              className="w-full max-w-3xl h-auto"
              fill="none"
            >
              <path
                d="M50 280 Q250 0 450 280"
                stroke="rgba(0,0,0,0.15)"
                strokeWidth="1"
                strokeDasharray="8 8"
                fill="none"
              />
            </svg>
          </div>

          {/* Central Stat */}
          <div className="relative z-10 text-center">
            <div
              className={`text-display-hero text-8xl md:text-9xl lg:text-[12rem] text-slate-900 transition-all duration-500 ${
                inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
              }`}
            >
              <AnimatedNumber value={stats[currentStat].value} inView={inView} />
            </div>
            <p
              className={`text-xl md:text-2xl text-slate-600 mt-4 transition-all duration-500 delay-200 ${
                inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              }`}
            >
              {stats[currentStat].label}
            </p>
          </div>

          {/* Stat Navigation Dots */}
          <div className="absolute right-8 top-1/2 -translate-y-1/2 flex flex-col gap-3">
            {stats.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentStat(index)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  currentStat === index
                    ? "bg-slate-900 scale-125"
                    : "bg-slate-300 hover:bg-slate-400"
                }`}
                aria-label={`View stat ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
