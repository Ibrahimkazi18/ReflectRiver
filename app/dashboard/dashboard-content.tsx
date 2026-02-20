"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendChart } from "@/components/ui/trend-chart";
import { WrapNotification } from "@/components/wrap/wrap-notification";
import {
    Heart,
    Brain,
    Smile,
    Target,
    AlertTriangle,
    TrendingUp,
    Flame,
    BookOpen,
    MessageCircle,
    Sparkles,
    ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { UserMetricsData, AggregateMetrics } from "@/lib/metrics";

interface DashboardContentProps {
    initialData: UserMetricsData;
}

interface NewWrap {
    id: string;
    period_label: string;
    wrap_type: "monthly" | "yearly";
}

const metricConfig = [
    {
        key: "mental_health_avg",
        title: "Mental Health",
        icon: Brain,
        color: "#a78bfa", // purple
        textColor: "text-purple-900",
        description: "Overall mental health",
    },
    {
        key: "happiness_avg",
        title: "Happiness",
        icon: Smile,
        color: "#4ade80", // green
        textColor: "text-green-900",
        description: "Joy and contentment levels",
    },
    {
        key: "stress_avg",
        title: "Stress Level",
        icon: AlertTriangle,
        color: "#fb923c", // orange
        textColor: "text-orange-900",
        description: "Current stress indicators",
    },
    {
        key: "accountability_avg",
        title: "Accountability",
        icon: Target,
        color: "#60a5fa", // blue
        textColor: "text-blue-900",
        description: "Keeping promises to yourself",
    },
    {
        key: "burnout_risk_avg",
        title: "Burnout Risk",
        icon: Heart,
        color: "#ef4444", // red
        textColor: "text-red-900",
        description: "Risk of exhaustion",
    },
];

export function DashboardContent({ initialData }: DashboardContentProps) {
    const { aggregate: metrics, streak, trends } = initialData;
    const [newWrap, setNewWrap] = useState<NewWrap | null>(null);

    useEffect(() => {
        // Check for new wraps on mount (strictly client-side Logic)
        async function checkForNewWrap() {
            try {
                // Check for pending wrap and auto-generate if needed
                const pendingRes = await fetch("/api/wrap/check-pending");
                if (pendingRes.ok) {
                    const data = await pendingRes.json();
                    if (data.pending) {
                        // Trigger auto-generation
                        const [year, month] = data.pending.month.split("-").map(Number);
                        const genRes = await fetch("/api/wrap/generate", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ type: "monthly", year, month }),
                        });
                        if (genRes.ok) {
                            const wrapData = await genRes.json();
                            if (wrapData.wrap && wrapData.is_new) {
                                setNewWrap({
                                    id: wrapData.wrap.id,
                                    period_label: wrapData.wrap.period_label,
                                    wrap_type: "monthly",
                                });
                            }
                        }
                    }
                }

                // Also check if there's a recently generated wrap they haven't seen
                const wrapsRes = await fetch("/api/wrap?list=true");
                if (wrapsRes.ok) {
                    const data = await wrapsRes.json();
                    const wraps = data.wraps || [];
                    if (wraps.length > 0) {
                        const latestWrap = wraps[0];
                        const wrapDate = new Date(latestWrap.created_at);
                        const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
                        // Show notification if wrap was created in last 24 hours
                        if (wrapDate > dayAgo && !newWrap) {
                            setNewWrap({
                                id: latestWrap.id,
                                period_label: latestWrap.period_label,
                                wrap_type: latestWrap.wrap_type,
                            });
                        }
                    }
                }
            } catch (error) {
                console.error("Error checking for new wrap:", error);
            }
        }

        checkForNewWrap();
    }, []);

    const getMetricValue = (key: string): number => {
        if (!metrics) return 0;
        const value = metrics[key as keyof AggregateMetrics];
        return typeof value === "number" ? Math.round(value) : 0;
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* New Wrap Notification */}
            {newWrap && (
                <WrapNotification
                    periodLabel={newWrap.period_label}
                    wrapType={newWrap.wrap_type}
                    wrapId={newWrap.id}
                    onDismiss={() => setNewWrap(null)}
                />
            )}

            {/* Header with Streak */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex-1">
                    <h1 className="text-2xl sm:text-3xl font-bold font-heading text-foreground">
                        How You Are
                    </h1>
                    <p className="text-sm sm:text-base text-muted-foreground mt-1">
                        Your mental health snapshot based on your journal entries
                    </p>
                </div>
                {streak && streak.current > 0 && (
                    <div className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full bg-orange-500/10 border border-orange-500/30 flex-shrink-0">
                        <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" />
                        <span className="font-bold text-orange-500">{streak.current}</span>
                        <span className="text-xs sm:text-sm text-orange-400">day{streak.current !== 1 ? 's' : ''}</span>
                    </div>
                )}
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                {metricConfig.map((metric) => {
                    const value = getMetricValue(metric.key);
                    
                    return (
                        <div 
                            key={metric.key} 
                            className="relative h-48 rounded-2xl overflow-hidden border border-slate-200 group cursor-pointer bg-gradient-to-b from-gray-50 to-gray-100"
                            style={{
                                animation: 'none',
                                transition: 'transform 0.3s ease',
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.animation = 'shake 0.5s ease-in-out infinite';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.animation = 'none';
                            }}
                        >
                            {/* Water fill background */}
                            <div 
                                className="absolute bottom-0 left-0 right-0 transition-all duration-700 ease-out"
                                style={{
                                    height: `${value}%`,
                                    backgroundColor: metric.color,
                                    opacity: 0.9,
                                }}
                            />
                            
                            {/* Wavy top border - SVG Wave */}
                            <div
                                className="absolute left-0 right-0 w-full overflow-hidden transition-all duration-700 ease-out"
                                style={{
                                    bottom: `calc(${value}% - 12px)`,
                                    height: '24px',
                                }}
                            >
                                <svg
                                    className="w-full h-full"
                                    viewBox="0 0 1200 24"
                                    preserveAspectRatio="none"
                                    style={{
                                        animation: 'wave 3s ease-in-out infinite',
                                    }}
                                >
                                    <path
                                        d="M0,16 Q150,-6 300,16 T600,16 T900,16 T1200,16 L1200,24 L0,24 Z"
                                        fill={metric.color}
                                        opacity="0.9"
                                    />
                                </svg>
                            </div>
                            
                            {/* Second wave layer for depth */}
                            <div
                                className="absolute left-0 right-0 w-full overflow-hidden transition-all duration-700 ease-out"
                                style={{
                                    bottom: `calc(${value}% - 16px)`,
                                    height: '24px',
                                }}
                            >
                                <svg
                                    className="w-full h-full"
                                    viewBox="0 0 1200 24"
                                    preserveAspectRatio="none"
                                    style={{
                                        animation: 'wave 2.5s ease-in-out infinite reverse',
                                    }}
                                >
                                    <path
                                        d="M0,16 Q100,33 200,16 T400,16 T600,16 T800,16 T1000,16 T1200,16 L1200,24 L0,24 Z"
                                        fill={metric.color}
                                        opacity="0.6"
                                    />
                                </svg>
                            </div>
                            {/* Third wave layer for extra depth */}
                            <div
                                className="absolute left-0 right-0 w-full overflow-hidden transition-all duration-700 ease-out"
                                style={{
                                    bottom: `calc(${value}% - 20px)`,
                                    height: '24px',
                                }}
                            >
                                <svg
                                    className="w-full h-full"
                                    viewBox="0 0 1200 24"
                                    preserveAspectRatio="none"
                                    style={{
                                        animation: 'wave 2.2s ease-in-out infinite',
                                    }}
                                >
                                    <path
                                        d="M0,16 Q200,0 400,16 T800,16 T1200,16 L1200,24 L0,24 Z"
                                        fill={metric.color}
                                        opacity="0.4"
                                    />
                                </svg>
                            </div>
                            
                            {/* Content */}
                            <div className="relative z-10 p-4 h-full flex flex-col justify-between">
                                {/* Top row: Percentage left, Title right */}
                                <div className="flex items-start justify-between">
                                    <span className={`text-3xl font-bold ${metric.textColor} drop-shadow-sm`}>
                                        {value}%
                                    </span>
                                    <span className={`text-sm font-semibold ${metric.textColor} drop-shadow-sm text-right leading-tight`}>
                                        {metric.title}
                                    </span>
                                </div>
                                
                                {/* Bottom: Icon and description (visible on hover or always) */}
                                <div className="space-y-2">
                                    <div className={`w-10 h-10 rounded-lg bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-sm`}>
                                        <metric.icon className={`w-6 h-6 ${metric.textColor}`} />
                                    </div>
                                    <p className={`text-xs ${metric.textColor} drop-shadow-sm`}>
                                        {metric.description}
                                    </p>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Add animations */}
            <style jsx>{`
                @keyframes shake {
                    0%, 100% { transform: translateX(0) rotate(0deg); }
                    25% { transform: translateX(-2.4px) rotate(-0.6deg); }
                    75% { transform: translateX(2.4px) rotate(0.6deg); }
                }
                
                @keyframes wave {
                    0%, 100% { 
                        transform: translateX(0) scaleY(1); 
                    }
                    50% { 
                        transform: translateX(-25px) scaleY(1.1); 
                    }
                }
            `}</style>

            {/* Quick Actions */}
            <div>
                <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-slate-900" />
                    Quick Actions
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                    <Link href="/dashboard/journal">
                        <Card className="hover:shadow-md hover:border-slate-900/30 transition-all cursor-pointer group h-full">
                            <CardContent className="p-6 flex items-center gap-4">
                                <div className="p-3 rounded-xl bg-slate-900/10 group-hover:bg-slate-900/20 transition-colors">
                                    <BookOpen className="w-6 h-6 text-slate-900" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-semibold text-foreground group-hover:text-slate-900 transition-colors">
                                        Write Entry
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                        Reflect on your day
                                    </p>
                                </div>
                                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                            </CardContent>
                        </Card>
                    </Link>

                    <Link href="/dashboard/ask">
                        <Card className="hover:shadow-md hover:border-slate-900/30 transition-all cursor-pointer group h-full">
                            <CardContent className="p-6 flex items-center gap-4">
                                <div className="p-3 rounded-xl bg-purple-500/10 group-hover:bg-purple-500/20 transition-colors">
                                    <MessageCircle className="w-6 h-6 text-purple-500" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-semibold text-foreground group-hover:text-slate-900 transition-colors">
                                        Ask Mirror
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                        Chat with your journal
                                    </p>
                                </div>
                                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                            </CardContent>
                        </Card>
                    </Link>

                    <Link href="/dashboard/insights">
                        <Card className="hover:shadow-md hover:border-slate-900/30 transition-all cursor-pointer group h-full">
                            <CardContent className="p-6 flex items-center gap-4">
                                <div className="p-3 rounded-xl bg-amber-500/10 group-hover:bg-amber-500/20 transition-colors">
                                    <TrendingUp className="w-6 h-6 text-amber-500" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-semibold text-foreground group-hover:text-slate-900 transition-colors">
                                        View Wraps
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                        Analyze your trends
                                    </p>
                                </div>
                                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                            </CardContent>
                        </Card>
                    </Link>
                </div>
            </div>

            {/* Trend Chart */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-slate-900" />
                        <CardTitle>Trends Over Time</CardTitle>
                    </div>
                </CardHeader>
                <CardContent>
                    {initialData.trends.length === 0 ? (
                        <div className="h-64 bg-muted/30 rounded-xl flex items-center justify-center border border-border">
                            <div className="text-center">
                                <TrendingUp className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                                <p className="text-muted-foreground text-sm">
                                    Start journaling to see your trends
                                </p>
                            </div>
                        </div>
                    ) : (
                        <TrendChart data={initialData.trends} />
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
