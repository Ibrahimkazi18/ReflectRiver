import Link from "next/link";

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <main className="min-h-screen flex items-center justify-center px-6 py-12 bg-background">
            {/* Background gradient */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
                <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent/5 rounded-full blur-3xl" />
            </div>

            <div className="relative w-full max-w-md">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2 justify-center mb-8">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 dark:bg-blue-500 flex items-center justify-center">
                        <span className="text-stone-50 dark:text-blue-50 font-bold text-xl font-heading">
                            R
                        </span>
                    </div>
                    <span className="text-2xl font-bold font-heading text-foreground tracking-tight">
                        REFLECTRIVER
                    </span>
                </Link>

                {/* Auth Card */}
                <div className="bg-card rounded-2xl border border-border p-8">
                    {children}
                </div>
            </div>
        </main>
    );
}
