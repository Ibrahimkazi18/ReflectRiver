import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export const metadata = {
    title: "Privacy Policy | ReflectRiver",
    description: "Privacy Policy for ReflectRiver - Your mental health journaling companion",
};

export default function PrivacyPolicyPage() {
    return (
        <div className="min-h-screen bg-background">
            <div className="max-w-4xl mx-auto px-4 py-12">
                <Link href="/">
                    <Button variant="ghost" className="gap-2 mb-8">
                        <ArrowLeft className="w-4 h-4" />
                        Back to Home
                    </Button>
                </Link>

                <h1 className="text-4xl font-bold text-foreground mb-2">Privacy Policy</h1>
                <p className="text-muted-foreground mb-8">Last updated: January 26, 2026</p>

                <div className="prose prose-neutral dark:prose-invert max-w-none space-y-8">
                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">1. Introduction</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            ReflectRiver (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;) is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our mental health journaling application and related services (collectively, the &quot;Service&quot;).
                        </p>
                        <p className="text-muted-foreground leading-relaxed">
                            By using the Service, you agree to the collection and use of information in accordance with this policy. If you do not agree with this policy, please do not use the Service.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">2. Information We Collect</h2>

                        <h3 className="text-lg font-medium text-foreground mt-4">2.1 Information You Provide</h3>
                        <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                            <li><strong>Account Information:</strong> Email address and authentication credentials when you create an account.</li>
                            <li><strong>Journal Entries:</strong> The content you write in your journal entries, including personal thoughts, feelings, and experiences.</li>
                            <li><strong>User Preferences:</strong> Settings and preferences you configure within the application.</li>
                        </ul>

                        <h3 className="text-lg font-medium text-foreground mt-4">2.2 Automatically Collected Information</h3>
                        <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                            <li><strong>Usage Data:</strong> Information about how you interact with the Service, including access times and pages viewed.</li>
                            <li><strong>Device Information:</strong> Browser type, operating system, and device identifiers.</li>
                        </ul>

                        <h3 className="text-lg font-medium text-foreground mt-4">2.3 AI-Generated Content</h3>
                        <p className="text-muted-foreground leading-relaxed">
                            We use artificial intelligence to analyze your journal entries and provide insights, reflections, and mental health metrics. This AI processing occurs to provide the core functionality of the Service.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">3. How We Use Your Information</h2>
                        <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                            <li>To provide, maintain, and improve the Service</li>
                            <li>To generate AI-powered insights and reflections from your journal entries</li>
                            <li>To calculate mental health metrics and track patterns over time</li>
                            <li>To send you notifications and updates about the Service</li>
                            <li>To respond to your inquiries and provide customer support</li>
                            <li>To detect, prevent, and address technical issues and security threats</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">4. Data Storage and Security</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            Your data is stored securely using Supabase, a trusted cloud infrastructure provider. We implement industry-standard security measures including:
                        </p>
                        <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                            <li>Encryption of data in transit (TLS/SSL) and at rest</li>
                            <li>Row-level security policies ensuring you can only access your own data</li>
                            <li>Regular security audits and updates</li>
                            <li>Secure authentication through Supabase Auth</li>
                        </ul>
                        <p className="text-muted-foreground leading-relaxed mt-4">
                            However, no method of transmission over the Internet or electronic storage is 100% secure. While we strive to use commercially acceptable means to protect your personal information, we cannot guarantee its absolute security.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">5. Data Sharing and Disclosure</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            We do not sell, trade, or rent your personal information to third parties. We may share your information only in the following circumstances:
                        </p>
                        <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                            <li><strong>Service Providers:</strong> With third-party vendors who assist us in operating the Service (e.g., Supabase for database, Google for AI processing)</li>
                            <li><strong>Legal Requirements:</strong> When required by law or to respond to valid legal processes</li>
                            <li><strong>Protection of Rights:</strong> To protect our rights, privacy, safety, or property</li>
                            <li><strong>Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">6. Your Rights and Choices</h2>
                        <p className="text-muted-foreground leading-relaxed">You have the right to:</p>
                        <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                            <li><strong>Access:</strong> Request access to your personal data</li>
                            <li><strong>Correction:</strong> Request correction of inaccurate data</li>
                            <li><strong>Deletion:</strong> Request deletion of your account and associated data</li>
                            <li><strong>Export:</strong> Request a copy of your data in a portable format</li>
                            <li><strong>Withdraw Consent:</strong> Withdraw consent for data processing at any time</li>
                        </ul>
                        <p className="text-muted-foreground leading-relaxed mt-4">
                            To exercise these rights, please contact us through the application settings or at the contact information provided below.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">7. Data Retention</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            We retain your personal information for as long as your account is active or as needed to provide you the Service. You may delete your journal entries at any time. Upon account deletion, we will delete or anonymize your data within 30 days, except where we are required to retain it for legal or legitimate business purposes.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">8. Children&apos;s Privacy</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            The Service is not intended for individuals under the age of 13 (or 16 in the European Union). We do not knowingly collect personal information from children. If we become aware that we have collected personal information from a child without parental consent, we will take steps to delete that information.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">9. International Data Transfers</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            Your information may be transferred to and processed in countries other than your country of residence. These countries may have data protection laws different from your country. By using the Service, you consent to the transfer of your information to these countries.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">10. Changes to This Policy</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the &quot;Last updated&quot; date. You are advised to review this Privacy Policy periodically for any changes.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">11. Contact Us</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            If you have any questions about this Privacy Policy, please contact us through the application or by visiting our support channels.
                        </p>
                    </section>
                </div>

                <div className="mt-12 pt-8 border-t border-border">
                    <p className="text-sm text-muted-foreground">
                        By using ReflectRiver, you acknowledge that you have read and understood this Privacy Policy.
                    </p>
                </div>
            </div>
        </div>
    );
}
