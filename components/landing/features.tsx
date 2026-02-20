"use client";

import { useState } from "react";
import { BookOpen, Sparkles, MessageCircle, Brain, Heart, Smile } from "lucide-react";

interface Feature {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  tagline: string;
  headline: string;
  highlightWord: string;
  description: string;
  bgColor: string;
  accentColor: string;
  cardBg: string;
  cardIcon: React.ComponentType<{ className?: string }>;
  cardText: string;
}

const features: Feature[] = [
  {
    id: "journal",
    name: "Journal",
    icon: BookOpen,
    tagline: "YOUR THOUGHTS, PRESERVED.",
    headline: "YOUR DAILY REFLECTIONS",
    highlightWord: "CAPTURED",
    description:
      "A distraction-free space to pour out your thoughts. Every entry is automatically saved and organized, letting you focus entirely on self-expression.",
    bgColor: "bg-[#0a3d47]",
    accentColor: "text-teal-400",
    cardBg: "bg-teal-100",
    cardIcon: Smile,
    cardText: "Write freely without distractions. Your entries are always safe.",
  },
  {
    id: "quick",
    name: "Quick Reflect",
    icon: Sparkles,
    tagline: "INSTANT CLARITY.",
    headline: "QUICK INSIGHTS ON",
    highlightWord: "DEMAND",
    description:
      "Get instant AI-powered reflections after every journal entry. Emotional summaries, key moments, and gentle insights—all in seconds.",
    bgColor: "bg-[#1e3a8a]",
    accentColor: "text-blue-300",
    cardBg: "bg-blue-100",
    cardIcon: Sparkles,
    cardText: "AI-powered insights delivered instantly after each entry.",
  },
  {
    id: "deep",
    name: "Deep Reflect",
    icon: Brain,
    tagline: "UNCOVER HIDDEN PATTERNS.",
    headline: "DEEPER UNDERSTANDING",
    highlightWord: "UNLOCKED",
    description:
      "Go beyond the surface. Deep Reflect analyzes your entries over time to reveal patterns, recurring themes, and the root causes behind your emotions.",
    bgColor: "bg-[#581c87]",
    accentColor: "text-purple-300",
    cardBg: "bg-purple-100",
    cardIcon: Brain,
    cardText: "Discover patterns you never knew existed in your life.",
  },
  {
    id: "vent",
    name: "Vent",
    icon: Heart,
    tagline: "A SPACE TO RELEASE.",
    headline: "LET IT ALL OUT",
    highlightWord: "SAFELY",
    description:
      "Sometimes you just need to vent. ReflectRiver provides an empathetic, non-judgmental space where you can express frustration, anger, or sadness without advice—just validation.",
    bgColor: "bg-[#991b1b]",
    accentColor: "text-red-300",
    cardBg: "bg-red-100",
    cardIcon: Heart,
    cardText: "Express yourself freely. No judgment, just understanding.",
  },
  {
    id: "ask",
    name: "Ask Journal",
    icon: MessageCircle,
    tagline: "TALK TO YOUR PAST.",
    headline: "CONVERSE WITH YOUR",
    highlightWord: "JOURNAL",
    description:
      'Ask questions like "Why do I feel stuck?" or "What made May special?" and get thoughtful, contextual answers drawn from your own entries.',
    bgColor: "bg-[#0f172a]",
    accentColor: "text-cyan-300",
    cardBg: "bg-cyan-100",
    cardIcon: MessageCircle,
    cardText: "Your journal remembers everything. Just ask.",
  },
];

export function Features() {
  const [activeTab, setActiveTab] = useState("journal");
  const activeFeature = features.find((f) => f.id === activeTab) || features[0];

  return (
    <section id="features" className={`${activeFeature.bgColor} transition-colors duration-700`}>
      {/* Tabs */}
      <div className="flex justify-center pt-12 pb-8 px-4">
        <div className="inline-flex items-center gap-1 px-2 py-2 rounded-full bg-black/20 backdrop-blur-sm">
          {features.map((feature) => (
            <button
              key={feature.id}
              onClick={() => setActiveTab(feature.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
                activeTab === feature.id
                  ? "bg-white text-slate-900 shadow-lg"
                  : "text-white/80 hover:text-white hover:bg-white/10"
              }`}
            >
              <feature.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{feature.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Feature Content */}
      <div className="max-w-7xl mx-auto px-6 pb-24">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Visual Side */}
          <div className="relative flex items-center justify-center min-h-[575px] md:min-h-[660px]">
            {/* Animated Background Shape */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-80 h-80 rounded-full bg-gradient-to-br from-white/10 to-transparent animate-float" />
            </div>

            {/* Central Visual Element */}
            <div className="relative">
              <div className="w-64 h-64 md:w-80 md:h-80 rounded-full bg-gradient-to-br from-white/20 to-white/5 backdrop-blur-xl flex items-center justify-center animate-float">
                <activeFeature.icon className="w-24 h-24 md:w-32 md:h-32 text-white/80" />
              </div>

              {/* Orbiting Elements */}
              <div className="absolute -top-8 right-0 w-16 h-16 rounded-full bg-white/10 animate-float-delayed" />
              <div className="absolute bottom-0 -left-8 w-20 h-20 rounded-full bg-white/10 animate-float" />
            </div>
          </div>

          {/* Text Side */}
          <div className="text-white space-y-6">
            {/* Tagline */}
            <p className="text-mono-caps text-white/60">{activeFeature.tagline}</p>

            {/* Headline */}
            <h2 className="text-display-hero text-4xl md:text-5xl lg:text-6xl">
              {activeFeature.headline}
              <br />
              <span className={activeFeature.accentColor}>
                {activeFeature.highlightWord}
              </span>
            </h2>

            {/* Description */}
            <p className="text-lg text-white/70 max-w-lg leading-relaxed">
              {activeFeature.description}
            </p>

            {/* Feature Card */}
            <div className={`${activeFeature.cardBg} rounded-2xl p-6 max-w-sm`}>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center flex-shrink-0">
                  <activeFeature.cardIcon className="w-6 h-6 text-slate-900" />
                </div>
                <div>
                  <p className="text-slate-700 text-sm leading-relaxed">
                    {activeFeature.cardText}
                  </p>
                  <button className="mt-3 px-4 py-2 bg-slate-900 text-white text-sm rounded-lg hover:bg-slate-800 transition-colors">
                    Learn more
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

