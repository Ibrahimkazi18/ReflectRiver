"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    Heart,
    BookOpen,
    MessageCircle,
    Brain,
    CreditCard,
    Settings,
    LogOut,
    Menu,
    User,
    Sparkles,
    Star,
    Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { NotificationPopover } from "@/components/ui/notification-popover";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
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

const navItems = [
    {
        title: "How You Are",
        href: "/dashboard",
        icon: Heart,
    },
    {
        title: "Journal",
        href: "/dashboard/journal",
        icon: BookOpen,
    },
    {
        title: "Ask Journal",
        href: "/dashboard/ask",
        icon: MessageCircle,
    },
    {
        title: "Wraps",
        href: "/dashboard/insights",
        icon: Brain,
    },
    {
        title: "Billing",
        href: "/dashboard/billing",
        icon: CreditCard,
    },
    {
        title: "Settings",
        href: "/dashboard/settings",
        icon: Settings,
    },
];

const planIcons: Record<PlanTier, typeof Sparkles> = {
    free: User,
    reflect: Sparkles,
    grow: Star,
    thrive: Zap,
};

const planColors: Record<PlanTier, string> = {
    free: "bg-gray-500/10 text-gray-500",
    reflect: "bg-purple-500/10 text-purple-500",
    grow: "bg-yellow-500/10 text-yellow-500",
    thrive: "bg-emerald-500/10 text-emerald-500",
};

function SidebarContent({ 
    onLinkClick, 
    onLogout,
    userProfile
}: { 
    onLinkClick?: () => void; 
    onLogout?: () => void;
    userProfile?: UserProfile | null;
}) {
    const pathname = usePathname();
    const PlanIcon = userProfile?.subscription?.plan_tier 
        ? planIcons[userProfile.subscription.plan_tier] 
        : User;

    return (
        <div className="flex flex-col h-full w-full bg-sidebar">
            {/* Logo */}
            <div className="p-6 border-b border-sidebar-border">
                <Link href="/dashboard" className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center">
                        <span className="text-stone-50 font-bold text-lg font-heading">
                            R
                        </span>
                    </div>
                    <span className="text-xl font-bold font-heading text-sidebar-foreground tracking-tight">
                        REFLECTRIVER
                    </span>
                </Link>
            </div>

            {/* Navigation */}
            <ScrollArea className="flex-1 px-4 py-6">
                <nav className="space-y-2">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={onLinkClick}
                                className={cn(
                                    "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200",
                                    isActive
                                        ? "bg-slate-900 text-stone-50 shadow-sm"
                                        : "text-sidebar-foreground/70 hover:bg-stone-100 hover:text-sidebar-foreground"
                                )}
                            >
                                <item.icon className="w-5 h-5" />
                                {item.title}
                            </Link>
                        );
                    })}
                </nav>
            </ScrollArea>

            {/* User Profile Section */}
            {userProfile && (
                <div className="px-4 py-3 border-t border-sidebar-border">
                    <div className="flex items-center gap-3 px-2 py-2">
                        <div className="w-10 h-10 rounded-full bg-sidebar-accent flex items-center justify-center flex-shrink-0">
                            <PlanIcon className="w-5 h-5 text-sidebar-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-sidebar-foreground truncate">
                                {userProfile.full_name || 'User'}
                            </p>
                            <p className="text-xs text-sidebar-foreground/60 truncate">
                                {userProfile.email}
                            </p>
                        </div>
                    </div>
                    {userProfile.subscription?.status === 'active' && (
                        <div className="px-2 mt-2">
                            <Badge 
                                variant="secondary" 
                                className={cn(
                                    "text-xs capitalize",
                                    planColors[userProfile.subscription.plan_tier]
                                )}
                            >
                                {userProfile.subscription.plan_tier} Plan
                            </Badge>
                        </div>
                    )}
                </div>
            )}

            {/* Logout */}
            <div className="p-4 border-t border-sidebar-border">
                <Button
                    variant="ghost"
                    className="w-full justify-start gap-3 text-sidebar-foreground/70 hover:text-destructive hover:bg-destructive/10"
                    onClick={onLogout}
                >
                    <LogOut className="w-5 h-5" />
                    Logout
                </Button>
            </div>
        </div>
    );
}

interface DashboardSidebarProps {
    isOpen: boolean;
    onClose?: () => void;
}

export function DashboardSidebar({ isOpen }: DashboardSidebarProps) {
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

    useEffect(() => {
        setMounted(true);
        fetchUserProfile();
    }, []);

    const fetchUserProfile = async () => {
        const supabase = createClient();
        
        // Get current user
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Get profile
        const { data: profile } = await supabase
            .from('profiles')
            .select('email, full_name')
            .eq('id', user.id)
            .single();

        // Get subscription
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

    return (
        <>
            {/* Desktop Sidebar - Warm Sand Background */}
            <aside
                className={cn(
                    "hidden md:flex flex-col flex-shrink-0 bg-sidebar border-r border-sidebar-border h-screen sticky top-0 transition-all duration-300 ease-in-out overflow-hidden",
                    isOpen ? "w-64" : "w-0 border-r-0"
                )}
            >
                <div className="w-64 h-full">
                    <SidebarContent onLogout={handleLogout} userProfile={userProfile} />
                </div>
            </aside>

            {/* Mobile Header - Warm Theme */}
            <header className="md:hidden fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border h-14">
                <div className="flex items-center justify-between px-4 h-full relative">
                    {/* Left: Hamburger */}
                    {mounted && (
                        <div className="flex items-center">
                            <Sheet>
                                <SheetTrigger asChild>
                                    <Button variant="ghost" size="icon" className="-ml-2">
                                        <Menu className="w-5 h-5" />
                                    </Button>
                                </SheetTrigger>
                                <SheetContent side="left" className="p-0 w-64 bg-sidebar border-sidebar-border">
                                    <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                                    <SidebarContent onLinkClick={() => { }} onLogout={handleLogout} userProfile={userProfile} />
                                </SheetContent>
                            </Sheet>
                        </div>
                    )}


                    {/* Right: Actions */}
                    <div className="flex items-center gap-1">
                        <NotificationPopover />
                        
                        {mounted && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="relative h-9 w-9 rounded-full bg-primary/10 hover:bg-primary/20"
                                    >
                                        <User className="h-4 w-4 text-primary" />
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
                                                        className={cn(
                                                            "mt-2 text-xs capitalize",
                                                            planColors[userProfile.subscription.plan_tier]
                                                        )}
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
                </div>
            </header>
        </>
    );
}
