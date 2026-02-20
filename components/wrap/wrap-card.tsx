"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface WrapCardProps {
    title: string;
    content: React.ReactNode;
    icon?: LucideIcon;
    variant?: "default" | "highlight" | "insight" | "prompt";
    className?: string;
}

export function WrapCard({
    title,
    content,
    icon: Icon,
    variant = "default",
    className,
}: WrapCardProps) {
    const variantStyles = {
        default: "bg-card border-border",
        highlight: "bg-primary/5 border-primary/20",
        insight: "bg-chart-1/10 border-chart-1/30",
        prompt: "bg-muted/50 border-dashed border-muted-foreground/30",
    };

    return (
        <Card
            className={cn(
                "transition-all duration-300 hover:shadow-md",
                variantStyles[variant],
                className
            )}
        >
            <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-3 text-lg font-medium">
                    {Icon && (
                        <div className="p-2 rounded-lg bg-primary/10">
                            <Icon className="w-5 h-5 text-primary" />
                        </div>
                    )}
                    {title}
                </CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground leading-relaxed">
                {content}
            </CardContent>
        </Card>
    );
}

interface EmotionTagProps {
    emotion: string;
}

export function EmotionTag({ emotion }: EmotionTagProps) {
    return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary/10 text-primary border border-primary/20">
            {emotion}
        </span>
    );
}

interface LoopCardProps {
    patternName: string;
    description: string;
}

export function LoopCard({ patternName, description }: LoopCardProps) {
    return (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <p className="font-medium text-amber-700 mb-1">
                {patternName}
            </p>
            <p className="text-sm text-muted-foreground">{description}</p>
        </div>
    );
}

interface ConflictCardProps {
    tension: string;
    description: string;
}

export function ConflictCard({ tension, description }: ConflictCardProps) {
    return (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20">
            <p className="font-medium text-rose-700 mb-1">
                {tension}
            </p>
            <p className="text-sm text-muted-foreground">{description}</p>
        </div>
    );
}

interface WinCardProps {
    type: string;
    description: string;
}

export function WinCard({ type, description }: WinCardProps) {
    const typeLabels: Record<string, string> = {
        showing_up: "🌟 Showing Up",
        emotional_honesty: "💭 Emotional Honesty",
        self_awareness: "🔍 Self-Awareness",
        resilience: "💪 Resilience",
    };

    return (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <p className="font-medium text-emerald-700 mb-1">
                {typeLabels[type] || type}
            </p>
            <p className="text-sm text-muted-foreground">{description}</p>
        </div>
    );
}
