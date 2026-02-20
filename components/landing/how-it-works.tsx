"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Globe, Brain, Shield, Heart } from "lucide-react";

interface Goal {
  id: string;
  headline: string;
  highlightWord: string;
  description: string;
  bgGradient: string;
  textColor: string;
  number: string;
}

const goals: Goal[] = [
  {
    id: "understand",
    headline: "UNDERSTAND YOURSELF",
    highlightWord: "BETTER",
    description: "Gain clarity on your emotions and behaviors",
    bgGradient: "from-blue-600 to-blue-800",
    textColor: "text-blue-300",
    number: "01",
  },
  {
    id: "patterns",
    headline: "DISCOVER HIDDEN",
    highlightWord: "PATTERNS",
    description: "Uncover recurring themes in your life",
    bgGradient: "from-purple-600 to-purple-800",
    textColor: "text-purple-300",
    number: "02",
  },
  {
    id: "growth",
    headline: "TRACK YOUR",
    highlightWord: "GROWTH",
    description: "See how far you've come over time",
    bgGradient: "from-teal-600 to-teal-800",
    textColor: "text-teal-300",
    number: "03",
  },
];

const actionCards = [
  {
    icon: Brain,
    title: "REFLECT",
    subtitle: "WITH AI",
    description: "Get personalized insights from every journal entry",
    bgColor: "bg-gradient-to-br from-blue-600 to-blue-700",
  },
  {
    icon: Heart,
    title: "EXPRESS",
    subtitle: "FREELY",
    description: "A safe, private space to process your emotions",
    bgColor: "bg-gradient-to-br from-teal-700 to-teal-800",
  },
  {
    icon: Shield,
    title: "PRIVATE",
    subtitle: "& SECURE",
    description: "Your thoughts are encrypted and never shared",
    bgColor: "bg-gradient-to-br from-slate-700 to-slate-800",
  },
];

export function HowItWorks() {
  const [currentGoal, setCurrentGoal] = useState(0);

  const nextGoal = () => setCurrentGoal((prev) => (prev + 1) % goals.length);
  const prevGoal = () => setCurrentGoal((prev) => (prev - 1 + goals.length) % goals.length);

  const goal = goals[currentGoal];

  return (
    <section id="how-it-works" className="bg-[#0a0a0a] py-24">
      {/* What's Your Goal Section */}
      <div className="relative overflow-hidden">
        {/* Header */}
        <div className="text-center mb-12 px-6">
          <span className="text-mono-caps text-slate-500">WHAT&apos;S YOUR GOAL</span>
        </div>

        {/* Goal Carousel */}
        <div className="relative flex items-center justify-center px-6">
          {/* Prev Button */}
          <button
            onClick={prevGoal}
            className="absolute left-4 md:left-12 z-10 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="w-6 h-6 text-white" />
          </button>

          {/* Goal Content */}
          <div className="text-center max-w-4xl mx-auto">
            <h2 className="text-display-hero text-4xl md:text-6xl lg:text-7xl text-white mb-4">
              {goal.headline}
              <br />
              <span className={goal.textColor}>{goal.highlightWord}</span>
            </h2>
            <p className="text-lg md:text-xl text-slate-400">{goal.description}</p>
          </div>

          {/* Next Button */}
          <button
            onClick={nextGoal}
            className="absolute right-4 md:right-12 z-10 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <ChevronRight className="w-6 h-6 text-white" />
          </button>
        </div>

        {/* Dots */}
        <div className="flex justify-center gap-2 mt-8">
          {goals.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentGoal(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                currentGoal === index ? "bg-white w-6" : "bg-white/30"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Action Cards */}
      <div className="max-w-7xl mx-auto px-6 mt-20">
        <div className="grid md:grid-cols-3 gap-4">
          {actionCards.map((card) => (
            <div
              key={card.title}
              className={`${card.bgColor} rounded-3xl p-6 md:p-8 group cursor-pointer hover:scale-[1.02] transition-transform duration-300`}
            >
              <div className="flex items-start justify-between mb-16">
                <div>
                  <h3 className="text-display-hero text-2xl md:text-3xl text-white">
                    {card.title}
                  </h3>
                  <p className="text-display-hero text-2xl md:text-3xl text-white/60">
                    {card.subtitle}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full border border-white/30 flex items-center justify-center">
                  <card.icon className="w-5 h-5 text-white" />
                </div>
              </div>
              <p className="text-white/70 text-sm">{card.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

