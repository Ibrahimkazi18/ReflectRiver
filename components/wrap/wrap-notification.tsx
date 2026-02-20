"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Brain, ChevronRight, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

interface WrapNotificationProps {
    periodLabel: string;
    wrapType: "monthly" | "yearly";
    wrapId?: string;
    onDismiss?: () => void;
}

export function WrapNotification({
    periodLabel,
    wrapType,
    wrapId,
    onDismiss,
}: WrapNotificationProps) {
    const [isVisible, setIsVisible] = useState(true);

    const handleDismiss = () => {
        setIsVisible(false);
        onDismiss?.();
    };

    if (!isVisible) return null;

    return (
        <Card className="relative overflow-hidden border-primary/30 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 mb-6">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent" />
            <CardContent className="relative p-4 sm:p-6 flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
                <div className="flex items-center gap-4 flex-1">
                    <div className="p-3 rounded-2xl bg-primary/20 shrink-0">
                        <Brain className="w-8 h-8 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="font-heading font-semibold text-lg leading-tight">
                            Your {periodLabel} ReflectRiver is ready 🧠
                        </p>
                        <p className="text-muted-foreground text-sm mt-1">
                            {wrapType === "yearly"
                                ? "A reflection on your year of journaling"
                                : "See patterns and insights from your month"}
                        </p>
                    </div>
                </div>
                
                <div className="flex items-center gap-3 w-full md:w-auto mt-2 md:mt-0">
                    <Button 
                        variant="ghost" 
                        onClick={handleDismiss}
                        className="flex-1 md:flex-none text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                    >
                        Dismiss
                    </Button>
                    <Link
                        href={
                            wrapId
                                ? `/dashboard/insights/wrap/${wrapId}`
                                : "/dashboard/insights"
                        }
                        className="flex-1 md:flex-none"
                    >
                        <Button className="w-full gap-2">
                            View My{" "}
                            {wrapType === "yearly" ? "Year" : "Month"}
                            <ChevronRight className="w-4 h-4" />
                        </Button>
                    </Link>
                </div>
            </CardContent>
        </Card>
    );
}

interface NewWrapAvailableProps {
    month: number;
    year: number;
}

export function NewWrapAvailable({ month, year }: NewWrapAvailableProps) {
    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];
    const periodLabel = `${monthNames[month - 1]} ${year}`;

    return (
        <WrapNotification
            periodLabel={periodLabel}
            wrapType="monthly"
        />
    );
}
