"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Check, Sparkles, Star, Zap, ArrowRight } from "lucide-react";
import { PAID_PLANS_ARRAY, type PlanConfig, type PlanTier } from "@/lib/pricing";

const tierColors: Record<Exclude<PlanTier, 'free'>, { bg: string; accent: string; button: string }> = {
  reflect: {
    bg: "bg-gradient-to-br from-teal-50 to-cyan-100",
    accent: "text-teal-700",
    button: "bg-teal-700 hover:bg-teal-600",
  },
  grow: {
    bg: "bg-gradient-to-br from-blue-50 to-indigo-100",
    accent: "text-blue-700",
    button: "bg-blue-700 hover:bg-blue-600",
  },
  thrive: {
    bg: "bg-gradient-to-br from-purple-50 to-violet-100",
    accent: "text-purple-700",
    button: "bg-purple-700 hover:bg-purple-600",
  },
};

const tierIcons: Record<Exclude<PlanTier, 'free'>, typeof Sparkles> = {
  reflect: Sparkles,
  grow: Star,
  thrive: Zap,
};

function PricingCard({ plan }: { plan: PlanConfig }) {
  const Icon = tierIcons[plan.id as Exclude<PlanTier, 'free'>];
  const colors = tierColors[plan.id as Exclude<PlanTier, 'free'>];

  return (
    <div
      className={`relative ${colors.bg} rounded-3xl p-8 flex flex-col ${
        plan.popular ? "ring-4 ring-slate-900 scale-105 z-10" : ""
      }`}
    >
      {/* Popular Badge */}
      {plan.popular && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2">
          <span className="bg-slate-900 text-white text-xs font-bold px-4 py-2 rounded-full uppercase tracking-wider">
            Most Popular
          </span>
        </div>
      )}

      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Icon className={`w-5 h-5 ${colors.accent}`} />
          <h3 className={`text-lg font-bold ${colors.accent}`}>{plan.name}</h3>
        </div>
        <p className="text-sm text-slate-600">{plan.tagline}</p>
      </div>

      {/* Price */}
      <div className="flex items-baseline gap-1 mb-6">
        <span className="text-5xl font-black text-slate-900">${plan.price}</span>
        <span className="text-slate-500">/month</span>
      </div>

      {/* Features */}
      <ul className="space-y-3 mb-8 flex-grow">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-3">
            <div className={`w-5 h-5 rounded-full ${colors.accent} bg-white flex items-center justify-center flex-shrink-0`}>
              <Check className="w-3 h-3" />
            </div>
            <span className="text-sm text-slate-700">{feature}</span>
          </li>
        ))}
      </ul>

      {/* CTA */}
      <Button
        size="lg"
        className={`w-full rounded-full ${colors.button} text-white font-medium`}
        asChild
      >
        <Link href="/signup" className="flex items-center justify-center gap-2">
          Get Started
          <ArrowRight className="w-4 h-4" />
        </Link>
      </Button>
    </div>
  );
}

export function Pricing() {
  return (
    <section id="pricing" className="py-24 px-6 bg-[#f5f3ef]">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="text-mono-caps text-slate-500 block mb-4">PRICING</span>
          <h2 className="text-display-hero text-4xl md:text-5xl lg:text-6xl text-slate-900 mb-4">
            CHOOSE YOUR
            <br />
            <span className="text-teal-600">JOURNEY</span>
          </h2>
          <p className="text-lg text-slate-600 max-w-xl mx-auto">
            Start understanding yourself better with the plan that fits your needs.
            All plans include a 14-day money-back guarantee.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {PAID_PLANS_ARRAY.map((plan: PlanConfig) => (
            <PricingCard key={plan.id} plan={plan} />
          ))}
        </div>

        {/* Trust Note */}
        <p className="text-center text-sm text-slate-500 mt-12">
          Cancel anytime. No questions asked. 100% secure payment processing.
        </p>
      </div>
    </section>
  );
}
