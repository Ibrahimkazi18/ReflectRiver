"use client";

import { useState, useEffect } from "react";
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from "recharts";

interface TrendDataPoint {
    entry_date: string;
    mental_health_avg: number;
    stress_avg: number;
    happiness_avg: number;
    accountability_avg: number;
    burnout_risk_avg: number;
}

interface TrendChartProps {
    data: TrendDataPoint[];
}

// Chart colors (updated to match new mental metrics design)
const metricConfig = [
    { key: "mental_health_avg", name: "Mental Health", color: "#a78bfa" },  // purple-400
    { key: "happiness_avg", name: "Happiness", color: "#4ade80" },          // green-400 (changed from orange)
    { key: "stress_avg", name: "Stress", color: "#fb923c" },                // orange-400 (changed from green)
    { key: "accountability_avg", name: "Accountability", color: "#60a5fa" }, // blue-400
    { key: "burnout_risk_avg", name: "Burnout Risk", color: "#ef4444" },    // red-500 (changed from pink)
];

const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

interface CustomTooltipProps {
    active?: boolean;
    payload?: Array<{
        name: string;
        value: number;
        color: string;
    }>;
    label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
    if (!active || !payload?.length) return null;

    return (
        <div className="bg-popover border border-border rounded-lg p-3 shadow-lg">
            <p className="text-sm font-medium text-foreground mb-2">
                {label && formatDate(label)}
            </p>
            <div className="space-y-1">
                {payload.map((entry) => (
                    <div key={entry.name} className="flex items-center justify-between gap-4 text-xs">
                        <div className="flex items-center gap-2">
                            <div
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: entry.color }}
                            />
                            <span className="text-muted-foreground">{entry.name}</span>
                        </div>
                        <span className="font-medium text-foreground">{Math.round(entry.value)}%</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export function TrendChart({ data }: TrendChartProps) {
    const [isDark, setIsDark] = useState(true);
    const [chartColors, setChartColors] = useState({
        chart1: "#a78bfa", // purple-400 - mental health
        chart2: "#4ade80", // green-400 - happiness (updated)
        chart3: "#fb923c", // orange-400 - stress (updated)
        chart4: "#60a5fa", // blue-400 - accountability
        chart5: "#ef4444", // red-500 - burnout (updated)
    });

    useEffect(() => {
        // Check initial theme and read CSS variables
        const updateThemeAndColors = () => {
            setIsDark(document.documentElement.classList.contains("dark"));

            // Read chart colors from CSS variables
            const styles = getComputedStyle(document.documentElement);
            setChartColors({
                chart1: styles.getPropertyValue("--chart-1").trim() || "#a78bfa",
                chart2: styles.getPropertyValue("--chart-2").trim() || "#fb923c",
                chart3: styles.getPropertyValue("--chart-3").trim() || "#4ade80",
                chart4: styles.getPropertyValue("--chart-4").trim() || "#60a5fa",
                chart5: styles.getPropertyValue("--chart-5").trim() || "#f472b6",
            });
        };
        updateThemeAndColors();

        // Listen for theme changes via MutationObserver
        const observer = new MutationObserver(updateThemeAndColors);
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ["class"],
        });

        return () => observer.disconnect();
    }, []);

    // Dynamic metric config using CSS variable colors
    const dynamicMetricConfig = [
        { key: "mental_health_avg", name: "Mental Health", color: chartColors.chart1 },
        { key: "happiness_avg", name: "Happiness", color: chartColors.chart2 },
        { key: "stress_avg", name: "Stress", color: chartColors.chart3 },
        { key: "accountability_avg", name: "Accountability", color: chartColors.chart4 },
        { key: "burnout_risk_avg", name: "Burnout Risk", color: chartColors.chart5 },
    ];

    // Theme-aware colors
    const axisColor = isDark ? "rgba(255, 255, 255, 0.6)" : "rgba(26, 21, 35, 0.6)";
    const gridColor = isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(26, 21, 35, 0.1)";
    const legendColor = isDark ? "rgba(255, 255, 255, 0.8)" : "rgba(26, 21, 35, 0.8)";

    if (!data || data.length === 0) {
        return (
            <div className="h-64 flex items-center justify-center text-muted-foreground">
                <p className="text-sm">No trend data available yet. Keep journaling!</p>
            </div>
        );
    }

    return (
        <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 10 }}>
                    <defs>
                        {dynamicMetricConfig.map((metric) => (
                            <linearGradient key={metric.key} id={`gradient-${metric.key}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={metric.color} stopOpacity={0.3} />
                                <stop offset="95%" stopColor={metric.color} stopOpacity={0} />
                            </linearGradient>
                        ))}
                    </defs>
                    <CartesianGrid
                        strokeDasharray="3 3"
                        stroke={gridColor}
                    />
                    <XAxis
                        dataKey="entry_date"
                        tickFormatter={formatDate}
                        stroke={axisColor}
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        domain={[0, 100]}
                        stroke={axisColor}
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `${value}%`}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                        wrapperStyle={{ fontSize: "12px", paddingTop: "16px" }}
                        iconType="circle"
                        iconSize={8}
                        formatter={(value) => <span style={{ color: legendColor }}>{value}</span>}
                    />
                    {dynamicMetricConfig.map((metric) => (
                        <Area
                            key={metric.key}
                            type="monotone"
                            dataKey={metric.key}
                            name={metric.name}
                            stroke={metric.color}
                            strokeWidth={2}
                            fill={`url(#gradient-${metric.key})`}
                            dot={false}
                            activeDot={{ r: 4, strokeWidth: 0, fill: metric.color }}
                        />
                    ))}
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}


