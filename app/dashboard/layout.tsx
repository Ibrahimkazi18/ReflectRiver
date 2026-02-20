"use client";

import { useState } from "react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { TopBar } from "@/components/dashboard/topbar";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    return (
        <div className="flex min-h-screen bg-background">
            <DashboardSidebar isOpen={isSidebarOpen} />
            <main className="flex-1 flex flex-col md:pt-0 pt-16 transition-all duration-300 w-full">
                <TopBar
                    onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    isSidebarOpen={isSidebarOpen}
                />
                <div className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto w-full max-w-[100vw]">{children}</div>
            </main>
        </div>
    );
}
