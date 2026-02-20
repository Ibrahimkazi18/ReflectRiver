"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

interface Star {
    x: number;
    y: number;
    size: number;
    opacity: number;
    speed: number;
}

export function StarField({ starCount = 300 }: { starCount?: number }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const starsRef = useRef<Star[]>([]);
    const animationRef = useRef<number>(0);
    const { resolvedTheme } = useTheme();

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        const initStars = () => {
            starsRef.current = Array.from({ length: starCount }, () => ({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 2 + 0.8,
                opacity: Math.random() * 0.4 + 0.5, // Higher opacity: 0.5 to 0.9
                speed: Math.random() * 0.2 + 0.05,
            }));
        };

        const animate = (time: number) => {
            if (!ctx || !canvas) return;

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Use black stars in light mode, white stars in dark mode
            const isLightMode = resolvedTheme === "light";

            starsRef.current.forEach((star) => {
                // Slow floating movement (no blinking)
                star.y -= star.speed * 0.15;
                star.x += Math.sin(time * 0.0005 + star.y * 0.01) * 0.03;

                // Wrap around
                if (star.y < -10) {
                    star.y = canvas.height + 10;
                    star.x = Math.random() * canvas.width;
                }
                if (star.x < -10) star.x = canvas.width + 10;
                if (star.x > canvas.width + 10) star.x = -10;

                // Draw star (constant opacity, no blinking)
                // Dark mode: cream/beige stars (#f2ebe2 = rgb 242, 235, 226)
                // Light mode: black stars on cream background
                ctx.beginPath();
                ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
                ctx.fillStyle = isLightMode
                    ? `rgba(0, 0, 0, ${star.opacity * 0.5})`  // Black stars
                    : `rgba(242, 235, 226, ${star.opacity})`;  // Cream/beige stars #f2ebe2
                ctx.fill();
            });

            animationRef.current = requestAnimationFrame(animate);
        };

        resizeCanvas();
        initStars();
        animationRef.current = requestAnimationFrame(animate);

        window.addEventListener("resize", () => {
            resizeCanvas();
            initStars();
        });

        return () => {
            cancelAnimationFrame(animationRef.current);
            window.removeEventListener("resize", resizeCanvas);
        };
    }, [starCount, resolvedTheme]);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 pointer-events-none z-0"
            style={{ background: "transparent" }}
        />
    );
}
