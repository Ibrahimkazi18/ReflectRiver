"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { WrapStory } from "@/components/wrap/wrap-story";
import { WrapRecord } from "@/lib/supabase/wraps";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function WrapViewPage() {
    const params = useParams();
    const router = useRouter();
    const wrapId = params.id as string;

    const [wrap, setWrap] = useState<WrapRecord | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchWrap();
    }, [wrapId]);

    const fetchWrap = async () => {
        try {
            const res = await fetch(`/api/wrap?id=${wrapId}`);
            const data = await res.json();

            if (!res.ok) throw new Error(data.error);

            if (data.wrap) {
                setWrap(data.wrap);
            } else {
                setError("Wrap not found");
            }
        } catch (err: any) {
            setError(err.message || "Failed to load wrap");
            toast.error("Failed to load wrap");
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="max-w-3xl mx-auto space-y-6">
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
            </div>
        );
    }

    if (error || !wrap) {
        return (
            <div className="max-w-3xl mx-auto text-center py-12">
                <p className="text-muted-foreground mb-4">
                    {error || "Wrap not found"}
                </p>
                <Button
                    variant="outline"
                    onClick={() => router.push("/dashboard/insights")}
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Wraps
                </Button>
            </div>
        );
    }

    return (
        <div>
            {/* Back Button */}
            <Button
                variant="ghost"
                onClick={() => router.push("/dashboard/insights")}
                className="mb-6"
            >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Wraps
            </Button>

            {/* Wrap Story */}
            <WrapStory
                wrap={wrap}
                onReflectionSaved={(reflection) => {
                    setWrap({
                        ...wrap,
                        content: { ...wrap.content, user_reflection: reflection },
                    });
                }}
            />
        </div>
    );
}
