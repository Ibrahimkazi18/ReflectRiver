"use client";

import { useState, useEffect } from "react";
import { Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeSwitcher() {
    const [mounted, setMounted] = useState(false);
    const [isDark, setIsDark] = useState(false); // Default to light

    useEffect(() => {
        // First check actual DOM state
        const htmlHasDark = document.documentElement.classList.contains("dark");

        // Check saved preference
        const saved = localStorage.getItem("reflectriver-theme");

        // Determine what theme should be applied
        let shouldBeDark: boolean;
        if (saved === "light") {
            shouldBeDark = false;
        } else if (saved === "dark") {
            shouldBeDark = true;
        } else {
            // No saved preference, default to light
            shouldBeDark = false;
        }

        // Apply theme to DOM
        if (shouldBeDark) {
            document.documentElement.classList.add("dark");
        } else {
            document.documentElement.classList.remove("dark");
        }

        // Sync state with applied theme
        setIsDark(shouldBeDark);
        setMounted(true);
    }, []);

    const toggleTheme = () => {
        const html = document.documentElement;
        const newIsDark = !isDark;

        if (newIsDark) {
            html.classList.add("dark");
            localStorage.setItem("reflectriver-theme", "dark");
        } else {
            html.classList.remove("dark");
            localStorage.setItem("reflectriver-theme", "light");
        }

        setIsDark(newIsDark);
    };

    if (!mounted) {
        return (
            <Button variant="ghost" size="icon" className="h-10 w-10">
                <Moon className="h-5 w-5" />
            </Button>
        );
    }

    return (
        <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            onClick={toggleTheme}
        >
            {isDark ? (
                <Sun className="h-5 w-5" />
            ) : (
                <Moon className="h-5 w-5" />
            )}
            <span className="sr-only">Toggle theme</span>
        </Button>
    );
}
