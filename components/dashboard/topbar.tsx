"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User, Menu, Settings, CreditCard, LogOut, Sparkles, Star, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NotificationPopover } from "@/components/ui/notification-popover";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { PlanTier } from "@/lib/pricing";

interface UserProfile {
    email: string;
    full_name: string | null;
    subscription?: {
        plan_tier: PlanTier;
        status: string;
    } | null;
}

interface TopBarProps {
    onMenuClick: () => void;
    isSidebarOpen: boolean;
}

const planIcons: Record<PlanTier, typeof Sparkles> = {
    free: User,
    reflect: Sparkles,
    grow: Star,
    thrive: Zap,
};

const planColors: Record<PlanTier, string> = {
    free: "bg-gray-500/10 text-gray-500 border-gray-500/20",
    reflect: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    grow: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
    thrive: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
};

export function TopBar({ onMenuClick, isSidebarOpen }: TopBarProps) {
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

    useEffect(() => {
        setMounted(true);
        fetchUserProfile();
    }, []);

    const fetchUserProfile = async () => {
        const supabase = createClient();
        
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: profile } = await supabase
            .from('profiles')
            .select('email, full_name')
            .eq('id', user.id)
            .single();

        const { data: subscription } = await supabase
            .from('subscriptions')
            .select('plan_tier, status')
            .eq('user_id', user.id)
            .single();

        setUserProfile({
            email: profile?.email || user.email || '',
            full_name: profile?.full_name || null,
            subscription: subscription ? {
                plan_tier: subscription.plan_tier,
                status: subscription.status
            } : null
        });
    };

    const handleLogout = async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        router.push("/login");
    };

    const PlanIcon = userProfile?.subscription?.plan_tier 
        ? planIcons[userProfile.subscription.plan_tier] 
        : User;

    return (
        <header className="sticky top-0 z-30 hidden md:flex h-14 sm:h-16 items-center gap-2 sm:gap-4 border-b border-border bg-background/95 backdrop-blur-sm px-4 sm:px-6 justify-between">
            <Button
                variant="ghost"
                size="icon"
                className="md:flex hidden text-muted-foreground hover:text-foreground hover:bg-accent"
                onClick={onMenuClick}
            >
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle sidebar</span>
            </Button>

            <div className="flex items-center gap-1 sm:gap-2">
                <NotificationPopover />

                {mounted && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="relative h-10 w-10 rounded-full bg-primary/10 hover:bg-primary/20"
                            >
                                <PlanIcon className="h-5 w-5 text-primary" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56 bg-popover border-border shadow-[0_16px_40px_rgba(15,9,0,0.12)]">
                            {userProfile && (
                                <>
                                    <div className="px-3 py-3">
                                        <p className="text-sm font-medium text-foreground truncate">
                                            {userProfile.full_name || 'User'}
                                        </p>
                                        <p className="text-xs text-muted-foreground truncate">
                                            {userProfile.email}
                                        </p>
                                        {userProfile.subscription?.status === 'active' && (
                                            <Badge 
                                                variant="outline" 
                                                className={`mt-2 text-xs capitalize ${planColors[userProfile.subscription.plan_tier]}`}
                                            >
                                                {userProfile.subscription.plan_tier} Plan
                                            </Badge>
                                        )}
                                    </div>
                                    <DropdownMenuSeparator className="bg-border" />
                                </>
                            )}
                            <DropdownMenuItem asChild className="text-muted-foreground hover:text-foreground focus:text-foreground focus:bg-accent cursor-pointer">
                                <Link href="/dashboard/settings" className="flex items-center gap-2">
                                    <Settings className="w-4 h-4" />
                                    Settings
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild className="text-muted-foreground hover:text-foreground focus:text-foreground focus:bg-accent cursor-pointer">
                                <Link href="/dashboard/billing" className="flex items-center gap-2">
                                    <CreditCard className="w-4 h-4" />
                                    Billing
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-border" />
                            <DropdownMenuItem
                                onClick={handleLogout}
                                className="text-destructive hover:text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                            >
                                <LogOut className="w-4 h-4 mr-2" />
                                Logout
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </div>
        </header>
    );
}
