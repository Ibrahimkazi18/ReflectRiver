"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import {
    BookOpen,
    Calendar,
    Sparkles,
    ChevronLeft,
    ChevronRight,
    Loader2,
    Trash2,
    Brain,
    Heart,
    TrendingUp,
    Activity,
    AlertTriangle,
    Lock,
    ArrowLeft,
    ArrowRight,
    Edit3,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

// Helper to get local date string (YYYY-MM-DD)
const getLocalDateString = (date: Date): string => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const formatFullDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
    });
};

const formatShortDate = (dateStr: string) => {
    const [, , day] = dateStr.split('-').map(Number);
    return day;
};

const formatMonthYear = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return {
        month: date.toLocaleDateString("en-US", { month: "long" }),
        year: year.toString(),
        day: day
    };
};

const formatFullDateWithDay = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "long",
        day: "numeric",
        year: "numeric",
    });
};

// Get dates from account creation to 1 year ahead
const getDateRange = (accountCreatedAt: string | null): string[] => {
    const dates: string[] = [];

    // Start date: account creation or 30 days ago
    let startDate: Date;
    if (accountCreatedAt) {
        startDate = new Date(accountCreatedAt);
    } else {
        startDate = new Date();
        startDate.setDate(startDate.getDate() - 30);
    }
    startDate.setHours(12, 0, 0, 0);

    // End date: 1 year from start date
    const endDate = new Date(startDate);
    endDate.setFullYear(endDate.getFullYear() + 1);
    endDate.setHours(12, 0, 0, 0);

    const current = new Date(startDate);
    const endStr = getLocalDateString(endDate);

    while (getLocalDateString(current) <= endStr) {
        dates.push(getLocalDateString(current));
        current.setDate(current.getDate() + 1);
    }

    return dates;
};

const groupDatesByMonth = (dates: string[]): Map<string, string[]> => {
    const grouped = new Map<string, string[]>();

    // First, group the provided dates
    dates.forEach((dateStr) => {
        const monthKey = dateStr.substring(0, 7);
        if (!grouped.has(monthKey)) {
            grouped.set(monthKey, []);
        }
        grouped.get(monthKey)!.push(dateStr);
    });

    // Now, ensure each month has all days from 1 to end of month for proper calendar display
    const result = new Map<string, string[]>();
    grouped.forEach((monthDates, monthKey) => {
        const [year, month] = monthKey.split("-").map(Number);
        const daysInMonth = new Date(year, month, 0).getDate();  // Last day of month
        const allDays: string[] = [];

        for (let day = 1; day <= daysInMonth; day++) {
            allDays.push(`${monthKey}-${String(day).padStart(2, '0')}`);
        }
        result.set(monthKey, allDays);
    });

    return result;
};

const getMonthName = (monthKey: string) => {
    const [year, month] = monthKey.split("-");
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
};

function MetricBar({ label, value, icon: Icon, color }: {
    label: string;
    value: number;
    icon: React.ElementType;
    color: string;
}) {
    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
                </div>
                <span className="font-medium text-foreground">{value}%</span>
            </div>
            <Progress value={value} className={`h-2 ${color}`} />
        </div>
    );
}

// Types for reflection and metrics
interface Reflection {
    emotional_summary: string;
    key_insights: any[];
    reflective_questions: string[];
    themes: any[];
}

interface Metrics {
    mental_health: number;
    stress: number;
    happiness: number;
    accountability: number;
    burnout_risk: number;
}


export default function JournalPage() {
    const [view, setView] = useState<"calendar" | "entry">("calendar");
    const [entries, setEntries] = useState<any[]>([]);
    const [selectedDate, setSelectedDate] = useState<string>("");
    const [selectedEntry, setSelectedEntry] = useState<any>(null);
    const [entryContent, setEntryContent] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isReflecting, setIsReflecting] = useState(false);
    const [reflection, setReflection] = useState<Reflection | null>(null);
    const [metrics, setMetrics] = useState<Metrics | null>(null);
    const [currentMonthIndex, setCurrentMonthIndex] = useState(0);
    const [accountCreatedAt, setAccountCreatedAt] = useState<string | null>(null);

    const today = getLocalDateString(new Date());
    const isToday = selectedDate === today;

    const dateRange = getDateRange(accountCreatedAt);
    const groupedDates = groupDatesByMonth(dateRange);
    const monthKeys = Array.from(groupedDates.keys()).reverse();

    // Set initial month index to current month when data loads
    useEffect(() => {
        if (monthKeys.length > 0) {
            const currentMonthKey = today.substring(0, 7); // YYYY-MM
            const index = monthKeys.indexOf(currentMonthKey);
            if (index >= 0) {
                setCurrentMonthIndex(index);
            }
        }
    }, [accountCreatedAt]); // Only run when account data changes

    // Fetch user account creation date
    useEffect(() => {
        const supabase = createClient();
        supabase.auth.getUser().then(({ data: { user } }) => {
            if (user?.created_at) {
                setAccountCreatedAt(user.created_at);
            }
        });
        fetchEntries();
    }, []);

    const fetchEntries = async () => {
        setIsLoading(true);
        try {
            const response = await fetch("/api/journal/entries");
            if (!response.ok) throw new Error("Failed to fetch entries");
            const data = await response.json();
            setEntries(data.entries || []);
        } catch (error) {
            console.error("Error fetching entries:", error);
            toast.error("Failed to load journal entries");
        } finally {
            setIsLoading(false);
        }
    };

    const loadEntryData = async (date: string) => {
        try {
            const response = await fetch(`/api/journal/entries?date=${date}`);
            if (!response.ok) throw new Error("Failed to fetch entry");

            const data = await response.json();
            console.log("API Response for date", date, ":", data);

            if (data.entry) {
                setSelectedEntry(data.entry);
                setEntryContent(data.entry.content || "");

                // Parse ai_reflections array from Supabase
                if (data.entry.ai_reflections) {
                    const refs = data.entry.ai_reflections;
                    console.log("Raw ai_reflections:", refs);

                    if (Array.isArray(refs) && refs.length > 0) {
                        const r = refs[0];
                        setReflection({
                            emotional_summary: r.emotional_summary || "",
                            key_insights: Array.isArray(r.key_insights) ? r.key_insights : [],
                            reflective_questions: Array.isArray(r.reflective_questions) ? r.reflective_questions : [],
                            themes: Array.isArray(r.themes) ? r.themes : [],
                        });
                        console.log("Set reflection:", r);
                    } else {
                        setReflection(null);
                    }
                } else {
                    setReflection(null);
                }

                // Parse mental_metrics array from Supabase
                if (data.entry.mental_metrics) {
                    const mets = data.entry.mental_metrics;
                    console.log("Raw mental_metrics:", mets);

                    if (Array.isArray(mets) && mets.length > 0) {
                        const m = mets[0];
                        setMetrics({
                            mental_health: Number(m.mental_health) || 0,
                            stress: Number(m.stress) || 0,
                            happiness: Number(m.happiness) || 0,
                            accountability: Number(m.accountability) || 0,
                            burnout_risk: Number(m.burnout_risk) || 0,
                        });
                        console.log("Set metrics:", m);
                    } else {
                        setMetrics(null);
                    }
                } else {
                    setMetrics(null);
                }
            } else {
                setSelectedEntry(null);
                setEntryContent("");
                setReflection(null);
                setMetrics(null);
            }
        } catch (error) {
            console.error("Error fetching entry:", error);
            toast.error("Failed to load entry details");
        }
    };

    const handleDateSelect = (date: string) => {
        if (date > today) return;
        setSelectedDate(date);
        setReflection(null);
        setMetrics(null);
        loadEntryData(date);
        setView("entry");
    };

    const handleBackToCalendar = () => {
        setView("calendar");
        setSelectedDate("");
        setSelectedEntry(null);
        setEntryContent("");
        setReflection(null);
        setMetrics(null);
    };

    const handleSave = async () => {
        if (!entryContent.trim()) {
            toast.error("Please write something before saving");
            return;
        }

        setIsSaving(true);
        try {
            const saveResponse = await fetch("/api/journal/entries", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    content: entryContent,
                    entry_date: selectedDate,
                }),
            });

            if (!saveResponse.ok) throw new Error("Failed to save entry");

            const saveData = await saveResponse.json();
            setSelectedEntry(saveData.entry);
            toast.success("Entry saved!");
            await fetchEntries();
        } catch (error) {
            console.error("Error saving:", error);
            toast.error("Failed to save entry");
        } finally {
            setIsSaving(false);
        }
    };

    const handleReflect = async () => {
        if (!selectedEntry) {
            toast.error("Please save your entry first");
            return;
        }

        setIsReflecting(true);
        try {
            const response = await fetch("/api/journal/reflect", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ entry_id: selectedEntry.id }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ error: "Unknown error" }));
                toast.error(errorData.message || errorData.error || "Failed to generate reflection");
                return;
            }

            toast.success("AI reflection generated!");

            // Wait briefly for DB to update, then reload
            await new Promise(resolve => setTimeout(resolve, 300));
            await loadEntryData(selectedDate);
        } catch (error) {
            console.error("Error generating reflection:", error);
            toast.error("Failed to generate reflection");
        } finally {
            setIsReflecting(false);
        }
    };

    const handleDeleteEntry = async (entryId: string) => {
        if (!confirm("Are you sure you want to delete this entry?")) return;

        try {
            const response = await fetch(`/api/journal/entries?id=${entryId}`, {
                method: "DELETE",
            });

            if (!response.ok) throw new Error("Failed to delete entry");

            toast.success("Entry deleted");
            setSelectedEntry(null);
            setEntryContent("");
            setReflection(null);
            setMetrics(null);
            await fetchEntries();
        } catch (error) {
            console.error("Error deleting:", error);
            toast.error("Failed to delete entry");
        }
    };

    const entryDatesSet = new Set(entries.map((e) => e.entry_date));
    const currentMonthKey = monthKeys[currentMonthIndex];
    const currentMonthDates = currentMonthKey ? groupedDates.get(currentMonthKey) || [] : [];
    // Fix: Use Date constructor with year/month to avoid timezone issues
    const firstDayOfMonth = currentMonthKey ? (() => {
        const [year, month] = currentMonthKey.split("-").map(Number);
        return new Date(year, month - 1, 1).getDay();
    })() : 0;

    // CALENDAR VIEW
    if (view === "calendar") {
        return (
            <div className="h-full w-full overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-border bg-background/95 backdrop-blur sticky top-0 z-10">
                    <div className="flex items-center gap-3">
                        <div className="p-2 sm:p-2.5 bg-[#0f172a] rounded-xl shadow-lg">
                            <Calendar className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                        </div>
                        <div>
                            <h2 className="text-xs sm:text-sm font-medium text-muted-foreground font-sans">My Journal</h2>
                            <h1 className="text-xl sm:text-2xl font-bold tracking-tight font-heading">
                                {currentMonthKey && getMonthName(currentMonthKey)}
                            </h1>
                        </div>
                    </div>
                    <div className="flex gap-1.5">
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-9 w-9 rounded-xl"
                            disabled={currentMonthIndex >= monthKeys.length - 1}
                            onClick={() => setCurrentMonthIndex((i) => i + 1)}
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-9 w-9 rounded-xl"
                            disabled={currentMonthIndex <= 0}
                            onClick={() => setCurrentMonthIndex((i) => i - 1)}
                        >
                            <ChevronRight className="w-4 h-4" />
                        </Button>
                    </div>
                </div>

                {/* Date Cards List */}
                <ScrollArea className="h-[calc(100vh-10rem)]">
                    <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                        {isLoading ? (
                            Array.from({ length: 10 }).map((_, i) => (
                                <Skeleton key={i} className="h-24 sm:h-28 w-full rounded-2xl" />
                            ))
                        ) : (
                            currentMonthDates.map((date) => {
                                const entry = entries.find((e) => e.entry_date === date);
                                const hasEntry = !!entry;
                                const isTodayDate = date === today;
                                const isFuture = date > today;
                                const fullDateWithDay = formatFullDateWithDay(date);
                                
                                // Calculate water level based on character count (max 2000)
                                const charCount = entry?.content?.length || 0;
                                const waterPercentage = Math.min((charCount / 2000) * 100, 100);

                                return (
                                    <Card
                                        key={date}
                                        className={`
                                            group relative overflow-hidden transition-all duration-300 hover:shadow-xl
                                            ${isFuture 
                                                ? "opacity-40 cursor-not-allowed bg-muted/50" 
                                                : "cursor-pointer"
                                            }
                                            ${isTodayDate 
                                                ? "border-2 border-[#0f172a] shadow-lg" 
                                                : hasEntry
                                                    ? "border-2 border-[#0f172a]/20"
                                                    : "border border-border hover:border-[#0f172a]/30"
                                            }
                                        `}
                                        style={{ animation: 'none', transition: 'transform 0.3s ease' }}
                                        onMouseEnter={e => { e.currentTarget.style.animation = 'shake 0.5s ease-in-out infinite'; }}
                                        onMouseLeave={e => { e.currentTarget.style.animation = 'none'; }}
                                        onClick={() => !isFuture && handleDateSelect(date)}
                                    >
                                        {/* Water Wave Background */}
                                        {hasEntry && (
                                            <div 
                                                className="absolute inset-0 pointer-events-none overflow-hidden"
                                                style={{
                                                    background: `linear-gradient(to top, rgba(9, 12, 20, 0.87) ${waterPercentage}%, transparent ${waterPercentage}%)` // darken by 40% more (0.624 + 0.25)
                                                    
                                                }}
                                            >
                                                {/* Animated Waves - Mental Metrics Card Style */}
                                                {(() => {
                                                    const waveColor = 'rgba(9, 12, 20, 0.87)'; // same as water fill
                                                    const waveHeight = window.innerWidth < 640 ? 16 : 24 * 1.05; // shorter on mobile
                                                    return <>
                                                        <div
                                                            className="absolute left-0 right-0 w-full overflow-hidden transition-all duration-700 ease-out"
                                                            style={{
                                                                bottom: `calc(${waterPercentage}% - 12.6px)`,
                                                                height: `${waveHeight}px`,
                                                            }}
                                                        >
                                                            <svg
                                                                className="w-full h-full"
                                                                viewBox={`0 0 1200 ${waveHeight}`}
                                                                preserveAspectRatio="none"
                                                                style={{ animation: 'wave 4.5s ease-in-out infinite' }}
                                                            >
                                                                <path
                                                                    d={`M0,${waveHeight * 0.67} C150,${waveHeight * 0.2} 150,${waveHeight * 0.2} 300,${waveHeight * 0.67} C450,${waveHeight * 1.12} 450,${waveHeight * 1.12} 600,${waveHeight * 0.67} C750,${waveHeight * 0.22} 750,${waveHeight * 0.22} 900,${waveHeight * 0.67} C1050,${waveHeight * 1.12} 1050,${waveHeight * 1.12} 1200,${waveHeight * 0.67} L1200,${waveHeight} L0,${waveHeight} Z`}
                                                                    fill={waveColor}
                                                                />
                                                            </svg>
                                                        </div>
                                                        <div
                                                            className="absolute left-0 right-0 w-full overflow-hidden transition-all duration-700 ease-out"
                                                            style={{
                                                                bottom: `calc(${waterPercentage}% - 16.8px)`,
                                                                height: `${waveHeight}px`,
                                                            }}
                                                        >
                                                            <svg
                                                                className="w-full h-full"
                                                                viewBox={`0 0 1200 ${waveHeight}`}
                                                                preserveAspectRatio="none"
                                                                style={{ animation: 'wave 3.75s ease-in-out infinite reverse' }}
                                                            >
                                                                <path
                                                                    d={`M0,${waveHeight * 0.67} C100,${waveHeight * 1.2} 100,${waveHeight * 1.2} 200,${waveHeight * 0.67} C400,${waveHeight * 0.12} 400,${waveHeight * 0.12} 600,${waveHeight * 0.67} C800,${waveHeight * 1.22} 800,${waveHeight * 1.22} 1000,${waveHeight * 0.67} C1100,${waveHeight * 0.2} 1100,${waveHeight * 0.2} 1200,${waveHeight * 0.67} L1200,${waveHeight} L0,${waveHeight} Z`}
                                                                    fill={waveColor}
                                                                />
                                                            </svg>
                                                        </div>
                                                        <div
                                                            className="absolute left-0 right-0 w-full overflow-hidden transition-all duration-700 ease-out"
                                                            style={{
                                                                bottom: `calc(${waterPercentage}% - 21px)`,
                                                                height: `${waveHeight}px`,
                                                            }}
                                                        >
                                                            <svg
                                                                className="w-full h-full"
                                                                viewBox={`0 0 1200 ${waveHeight}`}
                                                                preserveAspectRatio="none"
                                                                style={{ animation: 'wave 3.3s ease-in-out infinite' }}
                                                            >
                                                                <path
                                                                    d={`M0,${waveHeight * 0.67} C200,${waveHeight * 0.12} 200,${waveHeight * 0.12} 400,${waveHeight * 0.67} C600,${waveHeight * 1.22} 600,${waveHeight * 1.22} 800,${waveHeight * 0.67} C1000,${waveHeight * 0.12} 1000,${waveHeight * 0.12} 1200,${waveHeight * 0.67} L1200,${waveHeight} L0,${waveHeight} Z`}
                                                                    fill={waveColor}
                                                                />
                                                            </svg>
                                                        </div>
                                                    </>;
                                                })()}
                                            </div>
                                        )}

                                        <CardContent className="p-5 sm:p-6 relative z-10">
                                            {/* Top Section: Percentage and Date */}
                                            <div className="flex items-start justify-between mb-4">
                                                {/* Left: Percentage */}
                                                <div>
                                                    {hasEntry ? (
                                                        <div className="relative w-fit">
                                                            <div className="text-3xl sm:text-4xl font-bold font-heading text-[#0f172a] dark:text-white">
                                                                {Math.round(waterPercentage)}%
                                                            </div>
                                                            <div
                                                                className="absolute top-0 left-0 text-3xl sm:text-4xl font-bold font-heading text-white pointer-events-none"
                                                                style={{
                                                                    maskImage: `linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) ${Math.max(0, Math.min(100, 100 - waterPercentage - 3))}%, rgba(0,0,0,1) 100%)`,
                                                                    WebkitMaskImage: `linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) ${Math.max(0, Math.min(100, 100 - waterPercentage - 3))}%, rgba(0,0,0,1) 100%)`,
                                                                }}
                                                            >
                                                                {Math.round(waterPercentage)}%
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="text-3xl sm:text-4xl font-bold font-heading text-muted-foreground/30">
                                                            0%
                                                        </div>
                                                    )}
                                                    {isTodayDate && (
                                                        <div className="mt-1 px-2 py-0.5 rounded-full bg-[#0f172a] text-white text-[10px] font-bold uppercase tracking-wide shadow-md font-sans inline-block">
                                                            Today
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Right: Full Date */}
                                                <div className="text-right">
                                                    <div className="relative w-fit ml-auto">
                                                        <div className="text-sm sm:text-xl font-semibold font-sans text-foreground">
                                                            {(() => {
                                                                const [year, month, day] = date.split('-').map(Number);
                                                                const d = new Date(year, month - 1, day);
                                                                const dayNum = d.getDate();
                                                                const daySuffix = (n => {
                                                                    if (n >= 11 && n <= 13) return 'th';
                                                                    switch (n % 10) {
                                                                        case 1: return 'st';
                                                                        case 2: return 'nd';
                                                                        case 3: return 'rd';
                                                                        default: return 'th';
                                                                    }
                                                                })(dayNum);
                                                                const weekday = d.toLocaleDateString('en-US', { weekday: 'short' });
                                                                return `${dayNum}${daySuffix}, ${weekday}`;
                                                            })()}
                                                        </div>
                                                        <div
                                                            className="absolute top-0 left-0 w-full text-sm sm:text-xl font-semibold font-sans text-white pointer-events-none"
                                                            style={{
                                                                maskImage: `linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) ${Math.max(0, Math.min(100, 100 - waterPercentage - 3))}%, rgba(0,0,0,1) 100%)`,
                                                                WebkitMaskImage: `linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) ${Math.max(0, Math.min(100, 100 - waterPercentage - 3))}%, rgba(0,0,0,1) 100%)`,
                                                            }}
                                                        >
                                                            {(() => {
                                                                const [year, month, day] = date.split('-').map(Number);
                                                                const d = new Date(year, month - 1, day);
                                                                const dayNum = d.getDate();
                                                                const daySuffix = (n => {
                                                                    if (n >= 11 && n <= 13) return 'th';
                                                                    switch (n % 10) {
                                                                        case 1: return 'st';
                                                                        case 2: return 'nd';
                                                                        case 3: return 'rd';
                                                                        default: return 'th';
                                                                    }
                                                                })(dayNum);
                                                                const weekday = d.toLocaleDateString('en-US', { weekday: 'short' });
                                                                return `${dayNum}${daySuffix}, ${weekday}`;
                                                            })()}
                                                        </div>
                                                    </div>

                                                </div>
                                            </div>

                                            {/* Bottom Section: Arrow Only */}
                                            {!isFuture && (
                                                <div className="transition-all duration-300 group-hover:translate-x-1 flex justify-end relative">
                                                    <ArrowRight 
                                                        className={`
                                                            w-5 h-5 sm:w-6 sm:h-6 transition-colors
                                                            ${isTodayDate || hasEntry
                                                                ? "text-[#0f172a] dark:text-white"
                                                                : "text-[#0f172a]/40 group-hover:text-[#0f172a] dark:text-gray-600 dark:group-hover:text-white"
                                                            }
                                                        `}
                                                    />
                                                    <ArrowRight 
                                                        className="absolute w-5 h-5 sm:w-6 sm:h-6 text-white pointer-events-none transition-colors"
                                                        style={{
                                                            maskImage: `linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) ${Math.max(0, Math.min(100, 100 - waterPercentage - 3))}%, rgba(0,0,0,1) 100%)`,
                                                            WebkitMaskImage: `linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) ${Math.max(0, Math.min(100, 100 - waterPercentage - 3))}%, rgba(0,0,0,1) 100%)`,
                                                        }}
                                                    />
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                );
                            })
                        )}
                    </div>
                </ScrollArea>

                {/* Wave Animation & Shake Styles */}
                <style jsx>{`
                    @keyframes wave {
                        0% { transform: translateX(0); }
                        50% { transform: translateX(-50%); }
                        100% { transform: translateX(0); }
                    }
                    @keyframes wave-slow {
                        0% { transform: translateX(0); }
                        50% { transform: translateX(-30%); }
                        100% { transform: translateX(0); }
                    }
                    .animate-wave {
                        animation: wave 8s ease-in-out infinite;
                    }
                    .animate-wave-slow {
                        animation: wave-slow 12s ease-in-out infinite;
                    }
                    @keyframes shake {
                        0%, 100% { transform: translateX(0); }
                        25% { transform: translateX(-1.7px) rotate(-0.4deg); }
                        75% { transform: translateX(1.7px) rotate(0.4deg); }
                    }
                `}</style>
            </div>
        );
    }

    // ENTRY VIEW - Journal writer full width, AI Reflection & Metrics below
    return (
        <div className="min-h-[calc(100vh-4rem)] flex flex-col gap-3 sm:gap-4 p-2 sm:p-4 md:p-6 overflow-y-auto">
            {/* Journal Writer - Full Width */}
            <Card className="w-full flex flex-col overflow-hidden border-border min-h-[500px]">
                <CardHeader className="pb-3 border-b border-border flex-shrink-0 p-3 sm:p-6">
                    <div className="flex flex-col space-y-3 sm:space-y-0 sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                        <div className="flex items-start sm:items-center gap-2 sm:gap-4 min-w-0 flex-1">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={handleBackToCalendar}
                                className="h-8 w-8 sm:h-9 sm:w-9 shrink-0"
                            >
                                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                            </Button>
                            <div className="min-w-0 flex-1">
                                <CardTitle className="text-base sm:text-lg md:text-xl flex items-center gap-2 flex-wrap">
                                    <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-slate-900 shrink-0" />
                                    <span className="truncate text-sm sm:text-base md:text-lg">{formatFullDate(selectedDate)}</span>
                                </CardTitle>
                                <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                                    {isToday ? (
                                        <span className="flex items-center gap-1 text-amber-400">
                                            <Edit3 className="w-3 h-3" />
                                            You can write and edit today's entry
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-1">
                                            <Lock className="w-3 h-3" />
                                            This entry is read-only
                                        </span>
                                    )}
                                </p>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center justify-end sm:justify-start gap-2 flex-shrink-0">
                            {selectedEntry && isToday && (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleDeleteEntry(selectedEntry.id)}
                                    className="text-destructive hover:text-destructive h-8 w-8 sm:h-9 sm:w-9"
                                >
                                    <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                </Button>
                            )}
                            {isToday && (
                                <>
                                    <Button
                                        variant="outline"
                                        className="gap-2 text-xs sm:text-sm px-3 sm:px-4"
                                        size="sm"
                                        disabled={!entryContent.trim() || isSaving}
                                        onClick={handleSave}
                                    >
                                        {isSaving ? (
                                            <>
                                                <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
                                                <span className="hidden sm:inline">Saving...</span>
                                            </>
                                        ) : (
                                            <>
                                                <Edit3 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                                <span>Save</span>
                                            </>
                                        )}
                                    </Button>
                                    <Button
                                        className="gap-2 text-xs sm:text-sm px-3 sm:px-4"
                                        size="sm"
                                        disabled={!selectedEntry || isReflecting}
                                        onClick={handleReflect}
                                    >
                                        {isReflecting ? (
                                            <>
                                                <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
                                                <span className="hidden sm:inline">Reflecting...</span>
                                            </>
                                        ) : (
                                            <>
                                                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                                <span>Reflect</span>
                                            </>
                                        )}
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
                    {isToday ? (
                        <RichTextEditor
                            content={entryContent}
                            onChange={setEntryContent}
                            placeholder="Start writing about your day..."
                            autoFocus
                            className="flex-1"
                        />
                    ) : (
                        <ScrollArea className="h-full">
                            <div className="p-4 sm:p-6">
                                <div className="text-foreground text-sm sm:text-base md:text-lg leading-relaxed min-h-[300px] sm:min-h-[500px] whitespace-pre-wrap">
                                    {entryContent || (
                                        <span className="text-muted-foreground italic">
                                            No entry was written for this date. Cannot change the past :)
                                        </span>
                                    )}
                                </div>
                            </div>
                        </ScrollArea>
                    )}
                </CardContent>
            </Card>

            {/* AI Reflection & Mental Metrics - Below the writer */}
            <div className="w-full flex flex-col lg:flex-row gap-3 sm:gap-4">
                {/* AI Reflection Panel */}
                <Card className="flex-1 flex flex-col overflow-hidden border-border min-h-[250px] lg:min-h-0">
                    <CardHeader className="pb-3 border-b border-border flex-shrink-0 p-3 sm:p-4">
                        <CardTitle className="text-xs sm:text-sm flex items-center gap-2">
                            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-900" />
                            AI Reflection
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 p-0 overflow-hidden">
                        <ScrollArea className="h-full">
                            <div className="p-3 sm:p-4 space-y-3 sm:space-y-4">
                                {reflection ? (
                                    <div className="space-y-3 sm:space-y-4">
                                        {reflection.emotional_summary && (
                                            <div className="space-y-2">
                                                <h4 className="text-xs sm:text-sm font-medium text-slate-900">Summary</h4>
                                                <p className="text-xs sm:text-sm text-foreground/80 leading-relaxed">
                                                    {reflection.emotional_summary}
                                                </p>
                                            </div>
                                        )}
                                        {reflection.key_insights && reflection.key_insights.length > 0 && (
                                            <div className="space-y-2">
                                                <h4 className="text-xs sm:text-sm font-medium text-slate-900">Key Insights</h4>
                                                <ul className="list-disc pl-4 space-y-1">
                                                    {reflection.key_insights.map((insight: string, i: number) => (
                                                        <li key={i} className="text-xs sm:text-sm text-foreground/80">{insight}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                        {reflection.themes && reflection.themes.length > 0 && (
                                            <div className="space-y-2">
                                                <h4 className="text-xs sm:text-sm font-medium text-slate-900">Themes</h4>
                                                <div className="flex flex-wrap gap-2">
                                                    {reflection.themes.map((theme: string, i: number) => (
                                                        <span key={i} className="px-2 py-1 bg-slate-900/10 rounded-md text-[10px] sm:text-xs text-slate-900 font-medium">
                                                            {theme}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <p className="text-xs sm:text-sm text-muted-foreground italic">
                                        {isReflecting
                                            ? "Generating AI reflection..."
                                            : selectedEntry
                                                ? "No reflection yet. Click 'Save & Reflect'."
                                                : "Write an entry and save to generate insights."}
                                    </p>
                                )}
                            </div>
                        </ScrollArea>
                    </CardContent>
                </Card>

                {/* Mental Metrics Panel */}
                <Card className="border-border flex-shrink-0 lg:w-[350px]">
                    <CardHeader className="pb-3 border-b border-border p-3 sm:p-4">
                        <CardTitle className="text-xs sm:text-sm flex items-center gap-2">
                            <Brain className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-900" />
                            Mental Metrics
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-3 sm:pt-4 p-3 sm:p-4 space-y-3 sm:space-y-4">
                        {metrics ? (
                            <>
                                <MetricBar
                                    label="Mental Health"
                                    value={metrics.mental_health}
                                    icon={Brain}
                                    color="[&>div]:bg-chart-1"
                                />
                                <MetricBar
                                    label="Happiness"
                                    value={metrics.happiness}
                                    icon={Heart}
                                    color="[&>div]:bg-chart-2"
                                />
                                <MetricBar
                                    label="Stress"
                                    value={metrics.stress}
                                    icon={Activity}
                                    color="[&>div]:bg-chart-3"
                                />
                                <MetricBar
                                    label="Accountability"
                                    value={metrics.accountability}
                                    icon={TrendingUp}
                                    color="[&>div]:bg-chart-4"
                                />
                                <MetricBar
                                    label="Burnout Risk"
                                    value={metrics.burnout_risk}
                                    icon={AlertTriangle}
                                    color="[&>div]:bg-chart-5"
                                />
                            </>
                        ) : (
                            <p className="text-xs sm:text-sm text-muted-foreground italic">
                                {isReflecting
                                    ? "Calculating metrics..."
                                    : selectedEntry
                                        ? "No metrics yet. Generate a reflection."
                                        : "Metrics appear after saving."}
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
