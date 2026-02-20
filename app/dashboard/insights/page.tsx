"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Brain,
    Calendar,
    ChevronRight,
    Sparkles,
    TrendingUp,
} from "lucide-react";
import Link from "next/link";

interface WrapListItem {
    id: string;
    wrap_type: "monthly" | "yearly";
    period_label: string;
    period_start: string;
    period_end: string;
    entry_count: number;
    created_at: string;
}

export default function InsightsPage() {
    const [wraps, setWraps] = useState<WrapListItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [pendingWrap, setPendingWrap] = useState<{
        month: string;
        year: number;
    } | null>(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            // Fetch existing wraps
            const wrapsRes = await fetch("/api/wrap?list=true");
            if (wrapsRes.ok) {
                const data = await wrapsRes.json();
                setWraps(data.wraps || []);
            }

            // Check if there's a pending wrap to generate (last month ended)
            const checkPendingRes = await fetch("/api/wrap/check-pending");
            if (checkPendingRes.ok) {
                const data = await checkPendingRes.json();
                if (data.pending) {
                    setPendingWrap(data.pending);
                    // Trigger auto-generation
                    await triggerAutoGenerate(data.pending);
                }
            }
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    const triggerAutoGenerate = async (pending: { month: string; year: number }) => {
        try {
            const [year, month] = pending.month.split("-").map(Number);
            await fetch("/api/wrap/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ type: "monthly", year, month }),
            });
            // Refresh list after generation
            const wrapsRes = await fetch("/api/wrap?list=true");
            if (wrapsRes.ok) {
                const data = await wrapsRes.json();
                setWraps(data.wraps || []);
            }
            setPendingWrap(null);
        } catch (error) {
            console.error("Error auto-generating wrap:", error);
        }
    };

    const monthlyWraps = wraps.filter((w) => w.wrap_type === "monthly");
    const yearlyWraps = wraps.filter((w) => w.wrap_type === "yearly");

    if (loading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-48" />
                <div className="grid gap-4 md:grid-cols-2">
                    <Skeleton className="h-48" />
                    <Skeleton className="h-48" />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 sm:space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-2xl sm:text-3xl font-bold font-heading mb-2">
                    Wraps
                </h1>
                <p className="text-sm sm:text-base text-muted-foreground">
                    Your mental health wraps are generated automatically at the end of each month
                </p>
            </div>

            {/* Pending generation notice */}
            {pendingWrap && (
                <Card className="border-slate-900/30 bg-slate-900/5">
                    <CardContent className="py-4">
                        <div className="flex items-center gap-3">
                            <div className="animate-spin">
                                <Brain className="w-5 h-5 text-slate-900" />
                            </div>
                            <p className="text-sm">
                                Generating your wrap for {pendingWrap.month}...
                            </p>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Monthly Wraps List */}
            <div>
                <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 flex items-center gap-2">
                    <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
                    Monthly Wraps
                </h2>
                {monthlyWraps.length === 0 ? (
                    <Card className="border-dashed">
                        <CardContent className="py-8 text-center">
                            <Brain className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                            <p className="text-muted-foreground">
                                No monthly wraps yet
                            </p>
                            <p className="text-sm text-muted-foreground/70 mt-2">
                                Your first wrap will appear here at the end of this month
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-3">
                        {monthlyWraps.map((wrap) => (
                            <Link
                                key={wrap.id}
                                href={`/dashboard/insights/wrap/${wrap.id}`}
                            >
                                <Card className="hover:shadow-md hover:border-slate-900/30 transition-all cursor-pointer">
                                    <CardContent className="flex items-center justify-between py-4">
                                        <div className="flex items-center gap-4">
                                            <div className="p-2 rounded-lg bg-slate-900/10">
                                                <Brain className="w-5 h-5 text-slate-900" />
                                            </div>
                                            <div>
                                                <p className="font-medium">
                                                    {wrap.period_label}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {wrap.entry_count}{" "}
                                                    {wrap.entry_count === 1
                                                        ? "entry"
                                                        : "entries"}{" "}
                                                    analyzed
                                                </p>
                                            </div>
                                        </div>
                                        <ChevronRight className="w-5 h-5 text-muted-foreground" />
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            {/* Yearly Wraps List */}
            <div>
                <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
                    Yearly Wraps
                </h2>
                {yearlyWraps.length === 0 ? (
                    <Card className="border-dashed">
                        <CardContent className="py-8 text-center">
                            <Sparkles className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                            <p className="text-muted-foreground">
                                No yearly wraps yet
                            </p>
                            <p className="text-sm text-muted-foreground/70 mt-2">
                                Your yearly wrap will be generated at the end of the year
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-3">
                        {yearlyWraps.map((wrap) => (
                            <Link
                                key={wrap.id}
                                href={`/dashboard/insights/wrap/${wrap.id}`}
                            >
                                <Card className="hover:shadow-md hover:border-slate-900/30 transition-all cursor-pointer bg-gradient-to-r from-slate-900/5 to-transparent">
                                    <CardContent className="flex items-center justify-between py-4">
                                        <div className="flex items-center gap-4">
                                            <div className="p-2 rounded-lg bg-slate-900/20">
                                                <Sparkles className="w-5 h-5 text-slate-900" />
                                            </div>
                                            <div>
                                                <p className="font-medium">
                                                    Year {wrap.period_label}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {wrap.entry_count}{" "}
                                                    {wrap.entry_count === 1
                                                        ? "entry"
                                                        : "entries"}{" "}
                                                    analyzed
                                                </p>
                                            </div>
                                        </div>
                                        <ChevronRight className="w-5 h-5 text-muted-foreground" />
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
