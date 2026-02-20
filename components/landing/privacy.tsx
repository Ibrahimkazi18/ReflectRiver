import { Shield, Lock, Eye, Database } from "lucide-react";

export function Privacy() {
    return (
        <section className="py-24 px-6">
            <div className="max-w-3xl mx-auto text-center">
                {/* Icon */}
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
                    <Shield className="w-8 h-8 text-primary" />
                </div>

                {/* Header */}
                <h2 className="text-3xl md:text-4xl font-bold font-heading text-foreground mb-4">
                    Your Thoughts Stay Yours
                </h2>

                {/* Description */}
                <p className="text-lg text-muted-foreground leading-relaxed mb-10">
                    We value your privacy and security above everything else. Your journal
                    entries are encrypted and stored securely. We do not sell, track,
                    share, or use your data for marketing, advertising, or any other
                    purpose. Your personal reflections belong to you and only you.
                </p>

                {/* Trust Badges */}
                <div className="flex flex-wrap justify-center gap-4">
                    <div className="flex items-center gap-2 px-4 py-2 bg-card rounded-full border border-border">
                        <Lock className="w-4 h-4 text-primary" />
                        <span className="text-sm text-foreground">End-to-End Encrypted</span>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 bg-card rounded-full border border-border">
                        <Eye className="w-4 h-4 text-primary" />
                        <span className="text-sm text-foreground">No Tracking</span>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 bg-card rounded-full border border-border">
                        <Database className="w-4 h-4 text-primary" />
                        <span className="text-sm text-foreground">You Own Your Data</span>
                    </div>
                </div>
            </div>
        </section>
    );
}
