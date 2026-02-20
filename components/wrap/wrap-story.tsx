"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
    WrapCard,
    EmotionTag,
    LoopCard,
    ConflictCard,
    WinCard,
} from "./wrap-card";
import {
    MonthlyWrapContent,
    YearlyWrapContent,
    WrapRecord,
} from "@/lib/supabase/wraps";
import {
    Brain,
    Heart,
    Zap,
    RefreshCw,
    AlertTriangle,
    Trophy,
    Lightbulb,
    MessageCircle,
    Sparkles,
    Calendar,
    BookOpen,
    Loader2,
    Send,
} from "lucide-react";
import { toast } from "sonner";

interface WrapStoryProps {
    wrap: WrapRecord;
    onReflectionSaved?: (reflection: string) => void;
}

export function WrapStory({ wrap, onReflectionSaved }: WrapStoryProps) {
    const [reflection, setReflection] = useState(
        wrap.content.user_reflection || ""
    );
    const [isSaving, setIsSaving] = useState(false);

    const content = wrap.content as MonthlyWrapContent;
    const isYearly = wrap.wrap_type === "yearly";
    const yearlyContent = isYearly ? (wrap.content as YearlyWrapContent) : null;

    const handleSaveReflection = async () => {
        if (!reflection.trim()) return;

        setIsSaving(true);
        try {
            const response = await fetch("/api/wrap", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    wrap_id: wrap.id,
                    reflection: reflection.trim(),
                }),
            });

            if (!response.ok) throw new Error("Failed to save reflection");

            toast.success("Reflection saved");
            onReflectionSaved?.(reflection.trim());
        } catch (error) {
            toast.error("Failed to save reflection");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-6 max-w-3xl mx-auto pb-12">
            {/* Header */}
            <div className="text-center py-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                    <Calendar className="w-4 h-4" />
                    {isYearly ? "Yearly" : "Monthly"} Wrap
                </div>
                <h1 className="text-3xl font-bold font-heading mb-2">
                    Your {wrap.period_label} ReflectRiver
                </h1>
                <p className="text-muted-foreground">
                    Based on {wrap.entry_count} journal{" "}
                    {wrap.entry_count === 1 ? "entry" : "entries"}
                </p>
                {wrap.is_sparse_data && (
                    <p className="text-sm text-amber-600 mt-2">
                        ✨ Limited data this period — insights are based on what
                        you shared
                    </p>
                )}
            </div>

            {/* Mental State Summary */}
            <WrapCard
                title="How You Felt"
                icon={Heart}
                variant="highlight"
                content={
                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            {content.mental_state_summary.dominant_emotions.map(
                                (emotion, i) => (
                                    <EmotionTag key={i} emotion={emotion} />
                                )
                            )}
                        </div>
                        <p className="text-foreground italic text-lg">
                            "{content.mental_state_summary.description}"
                        </p>
                    </div>
                }
            />

            {/* Emotional Stability */}
            <WrapCard
                title="Emotional Flow"
                icon={Brain}
                content={
                    <div className="space-y-3">
                        <div className="flex items-center gap-2">
                            <span
                                className={`px-3 py-1 rounded-full text-sm font-medium ${content.emotional_stability
                                        .stability_type === "stable"
                                        ? "bg-emerald-500/10 text-emerald-600"
                                        : content.emotional_stability
                                            .stability_type === "volatile"
                                            ? "bg-rose-500/10 text-rose-600"
                                            : "bg-amber-500/10 text-amber-600"
                                    }`}
                            >
                                {content.emotional_stability.stability_type
                                    .charAt(0)
                                    .toUpperCase() +
                                    content.emotional_stability.stability_type.slice(
                                        1
                                    )}
                            </span>
                        </div>
                        <p>{content.emotional_stability.description}</p>
                        {content.emotional_stability.significant_shifts &&
                            content.emotional_stability.significant_shifts
                                .length > 0 && (
                                <div className="mt-2 p-3 rounded-lg bg-muted/50">
                                    <p className="text-sm font-medium mb-1">
                                        Notable shifts:
                                    </p>
                                    <ul className="text-sm space-y-1">
                                        {content.emotional_stability.significant_shifts.map(
                                            (shift, i) => (
                                                <li key={i}>• {shift}</li>
                                            )
                                        )}
                                    </ul>
                                </div>
                            )}
                    </div>
                }
            />

            {/* Energy Patterns */}
            <WrapCard
                title="Energy & Focus"
                icon={Zap}
                content={
                    <div className="space-y-3">
                        <p>{content.energy_patterns.description}</p>
                        {content.energy_patterns.correlations &&
                            content.energy_patterns.correlations.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {content.energy_patterns.correlations.map(
                                        (c, i) => (
                                            <span
                                                key={i}
                                                className="px-3 py-1 rounded-lg bg-chart-2/10 text-chart-2 text-sm"
                                            >
                                                💡 {c}
                                            </span>
                                        )
                                    )}
                                </div>
                            )}
                    </div>
                }
            />

            {/* Recurring Loops */}
            {content.recurring_loops && content.recurring_loops.length > 0 && (
                <WrapCard
                    title="Patterns That Returned"
                    icon={RefreshCw}
                    content={
                        <div className="space-y-3">
                            {content.recurring_loops.map((loop, i) => (
                                <LoopCard
                                    key={i}
                                    patternName={loop.pattern_name}
                                    description={loop.description}
                                />
                            ))}
                        </div>
                    }
                />
            )}

            {/* Inner Conflicts */}
            {content.inner_conflicts && content.inner_conflicts.length > 0 && (
                <WrapCard
                    title="Where You Felt Friction"
                    icon={AlertTriangle}
                    content={
                        <div className="space-y-3">
                            {content.inner_conflicts.map((conflict, i) => (
                                <ConflictCard
                                    key={i}
                                    tension={conflict.tension}
                                    description={conflict.description}
                                />
                            ))}
                        </div>
                    }
                />
            )}

            {/* Quiet Wins */}
            {content.quiet_wins && content.quiet_wins.length > 0 && (
                <WrapCard
                    title="Your Quiet Wins"
                    icon={Trophy}
                    variant="highlight"
                    content={
                        <div className="space-y-3">
                            {content.quiet_wins.map((win, i) => (
                                <WinCard
                                    key={i}
                                    type={win.achievement_type}
                                    description={win.description}
                                />
                            ))}
                        </div>
                    }
                />
            )}

            {/* Core Insight - The Star */}
            <WrapCard
                title="Your Core Insight"
                icon={Lightbulb}
                variant="insight"
                content={
                    <div className="space-y-4">
                        <p className="text-xl font-medium text-foreground">
                            {content.core_insight.insight}
                        </p>
                        {content.core_insight.grounding_evidence && (
                            <p className="text-sm opacity-80 italic">
                                Evidence: {content.core_insight.grounding_evidence}
                            </p>
                        )}
                    </div>
                }
            />

            {/* Yearly-only sections */}
            {isYearly && yearlyContent && (
                <>
                    {/* Mental Seasons */}
                    {yearlyContent.mental_seasons &&
                        yearlyContent.mental_seasons.length > 0 && (
                            <WrapCard
                                title="Your Mental Seasons"
                                icon={Calendar}
                                content={
                                    <div className="grid gap-3">
                                        {yearlyContent.mental_seasons.map(
                                            (season, i) => (
                                                <div
                                                    key={i}
                                                    className="p-4 rounded-xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20"
                                                >
                                                    <p className="font-medium text-blue-700 mb-1">
                                                        {season.season}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {season.description}
                                                    </p>
                                                </div>
                                            )
                                        )}
                                    </div>
                                }
                            />
                        )}

                    {/* Beliefs */}
                    <WrapCard
                        title="Beliefs Formed & Released"
                        icon={Sparkles}
                        content={
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="p-4 rounded-xl bg-emerald-500/10">
                                    <p className="font-medium text-emerald-700 mb-2">
                                        Formed
                                    </p>
                                    <ul className="space-y-1 text-sm">
                                        {yearlyContent.beliefs_formed?.map(
                                            (b, i) => (
                                                <li key={i}>+ {b}</li>
                                            )
                                        )}
                                    </ul>
                                </div>
                                <div className="p-4 rounded-xl bg-rose-500/10">
                                    <p className="font-medium text-rose-700 mb-2">
                                        Released
                                    </p>
                                    <ul className="space-y-1 text-sm">
                                        {yearlyContent.beliefs_released?.map(
                                            (b, i) => (
                                                <li key={i}>- {b}</li>
                                            )
                                        )}
                                    </ul>
                                </div>
                            </div>
                        }
                    />

                    {/* Identity Shift */}
                    <WrapCard
                        title="How You've Changed"
                        icon={BookOpen}
                        variant="highlight"
                        content={
                            <p className="text-lg">
                                {yearlyContent.identity_shift_summary}
                            </p>
                        }
                    />

                    {/* Pattern to Break */}
                    {yearlyContent.pattern_to_break && (
                        <WrapCard
                            title="One Pattern to Consider Breaking"
                            icon={RefreshCw}
                            content={
                                <p className="text-amber-700">
                                    {yearlyContent.pattern_to_break}
                                </p>
                            }
                        />
                    )}

                    {/* Letter from Mindfold */}
                    {yearlyContent.letter_from_mindfold && (
                        <WrapCard
                            title="A Letter From ReflectRiver"
                            icon={Heart}
                            variant="insight"
                            content={
                                <div className="prose prose-sm dark:prose-invert max-w-none">
                                    {yearlyContent.letter_from_mindfold
                                        .split("\n\n")
                                        .map((para, i) => (
                                            <p key={i}>{para}</p>
                                        ))}
                                </div>
                            }
                        />
                    )}
                </>
            )}

            {/* Closing Reflection Prompt */}
            <WrapCard
                title="Reflect on This"
                icon={MessageCircle}
                variant="prompt"
                content={
                    <div className="space-y-4">
                        <p className="text-lg font-medium text-foreground">
                            {content.closing_prompt}
                        </p>
                        <div className="space-y-3">
                            <Textarea
                                placeholder="Write your reflection here... (optional)"
                                value={reflection}
                                onChange={(e) => setReflection(e.target.value)}
                                className="min-h-[100px] resize-none"
                            />
                            <Button
                                onClick={handleSaveReflection}
                                disabled={!reflection.trim() || isSaving}
                                className="w-full sm:w-auto"
                            >
                                {isSaving ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-4 h-4 mr-2" />
                                        Save Reflection
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                }
            />
        </div>
    );
}
