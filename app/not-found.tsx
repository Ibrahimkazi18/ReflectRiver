"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
    const router = useRouter();

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
            <div className="text-center max-w-md">
                {/* 404 Number */}
                <h1 className="text-9xl font-bold text-primary/20 font-heading select-none">
                    404
                </h1>

                {/* Message */}
                <h2 className="text-2xl font-semibold text-foreground mt-4">
                    Page Not Found
                </h2>
                <p className="text-muted-foreground mt-2">
                    The page you&apos;re looking for doesn&apos;t exist or has been moved.
                </p>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
                    <Button
                        variant="outline"
                        className="gap-2 cursor-pointer hover:bg-accent transition-colors"
                        onClick={() => router.back()}
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Go Back
                    </Button>
                    <Link href="/dashboard">
                        <Button className="gap-2 w-full cursor-pointer hover:opacity-90 transition-opacity">
                            <Home className="w-4 h-4" />
                            Back to Dashboard
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Decorative elements */}
            <div className="absolute inset-0 -z-10 overflow-hidden">
                <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />
            </div>
        </div>
    );
}
