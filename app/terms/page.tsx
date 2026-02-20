import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export const metadata = {
    title: "Terms of Service | ReflectRiver",
    description: "Terms of Service for ReflectRiver - Your mental health journaling companion",
};

export default function TermsOfServicePage() {
    return (
        <div className="min-h-screen bg-background">
            <div className="max-w-4xl mx-auto px-4 py-12">
                <Link href="/">
                    <Button variant="ghost" className="gap-2 mb-8">
                        <ArrowLeft className="w-4 h-4" />
                        Back to Home
                    </Button>
                </Link>

                <h1 className="text-4xl font-bold text-foreground mb-2">Terms of Service</h1>
                <p className="text-muted-foreground mb-8">Last updated: January 26, 2026</p>

                <div className="prose prose-neutral dark:prose-invert max-w-none space-y-8">
                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">1. Acceptance of Terms</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            By accessing or using ReflectRiver (&quot;the Service&quot;), you agree to be bound by these Terms of Service (&quot;Terms&quot;). If you do not agree to these Terms, you may not access or use the Service.
                        </p>
                        <p className="text-muted-foreground leading-relaxed">
                            We reserve the right to modify these Terms at any time. Your continued use of the Service after any such changes constitutes your acceptance of the new Terms.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">2. Description of Service</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            ReflectRiver is a personal journaling application that uses artificial intelligence to provide insights, reflections, and mental health metrics based on your journal entries. The Service is designed to support personal reflection and self-awareness.
                        </p>
                    </section>

                    <section className="bg-destructive/10 p-6 rounded-lg border border-destructive/20">
                        <h2 className="text-2xl font-semibold text-destructive">3. IMPORTANT DISCLAIMERS</h2>

                        <h3 className="text-lg font-medium text-foreground mt-4">3.1 Not Medical Advice</h3>
                        <p className="text-muted-foreground leading-relaxed">
                            <strong>THE SERVICE IS NOT A SUBSTITUTE FOR PROFESSIONAL MEDICAL ADVICE, DIAGNOSIS, OR TREATMENT.</strong> The AI-generated insights, reflections, mental health metrics, and any other content provided by the Service are for informational and self-reflection purposes only.
                        </p>
                        <p className="text-muted-foreground leading-relaxed mt-2">
                            <strong>NEVER DISREGARD PROFESSIONAL MEDICAL ADVICE OR DELAY SEEKING IT BECAUSE OF SOMETHING YOU HAVE READ OR RECEIVED FROM THE SERVICE.</strong>
                        </p>

                        <h3 className="text-lg font-medium text-foreground mt-4">3.2 Not Therapy or Counseling</h3>
                        <p className="text-muted-foreground leading-relaxed">
                            The Service does not provide therapy, counseling, or any form of mental health treatment. The AI-generated content is not created by licensed mental health professionals and should not be relied upon for medical decisions.
                        </p>

                        <h3 className="text-lg font-medium text-foreground mt-4">3.3 Emergency Situations</h3>
                        <p className="text-muted-foreground leading-relaxed">
                            <strong>IF YOU ARE EXPERIENCING A MENTAL HEALTH CRISIS, SUICIDAL THOUGHTS, OR ANY EMERGENCY, PLEASE IMMEDIATELY CONTACT:</strong>
                        </p>
                        <ul className="list-disc pl-6 text-muted-foreground space-y-1 mt-2">
                            <li>Emergency Services: 911 (US) or your local emergency number</li>
                            <li>National Suicide Prevention Lifeline: 988 (US)</li>
                            <li>Crisis Text Line: Text HOME to 741741</li>
                            <li>Your local mental health crisis center</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">4. User Accounts</h2>
                        <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                            <li>You must be at least 13 years old (or 16 in the EU) to use the Service</li>
                            <li>You are responsible for maintaining the confidentiality of your account credentials</li>
                            <li>You are responsible for all activities that occur under your account</li>
                            <li>You agree to provide accurate and complete information when creating an account</li>
                            <li>You must notify us immediately of any unauthorized use of your account</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">5. User Content</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            You retain ownership of all content you create through the Service, including journal entries. By using the Service, you grant us a limited license to process your content for the purpose of providing the Service (e.g., AI analysis, storage, display).
                        </p>
                        <p className="text-muted-foreground leading-relaxed mt-2">
                            You are solely responsible for your content and agree not to submit content that:
                        </p>
                        <ul className="list-disc pl-6 text-muted-foreground space-y-2 mt-2">
                            <li>Violates any applicable law or regulation</li>
                            <li>Infringes on the rights of any third party</li>
                            <li>Contains malicious code or attempts to compromise the Service</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">6. Acceptable Use</h2>
                        <p className="text-muted-foreground leading-relaxed">You agree not to:</p>
                        <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                            <li>Use the Service for any unlawful purpose</li>
                            <li>Attempt to gain unauthorized access to the Service or its systems</li>
                            <li>Interfere with or disrupt the Service or its infrastructure</li>
                            <li>Reverse engineer, decompile, or disassemble any part of the Service</li>
                            <li>Use automated systems to access the Service without our permission</li>
                            <li>Impersonate any person or entity</li>
                            <li>Share your account with others or create multiple accounts</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">7. Intellectual Property</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            The Service, including its design, features, and content (excluding user content), is owned by ReflectRiver and is protected by copyright, trademark, and other intellectual property laws. You may not copy, modify, distribute, or create derivative works based on the Service without our express permission.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">8. AI-Generated Content</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            The Service uses artificial intelligence to generate insights, reflections, and metrics. You acknowledge that:
                        </p>
                        <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                            <li>AI-generated content may not always be accurate or appropriate</li>
                            <li>AI responses are based on patterns and algorithms, not human judgment</li>
                            <li>You should not rely solely on AI-generated content for important decisions</li>
                            <li>We are not responsible for how you interpret or use AI-generated content</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">9. Limitation of Liability</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            TO THE MAXIMUM EXTENT PERMITTED BY LAW, REFLECTRIVER AND ITS AFFILIATES, OFFICERS, DIRECTORS, EMPLOYEES, AND AGENTS SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING BUT NOT LIMITED TO:
                        </p>
                        <ul className="list-disc pl-6 text-muted-foreground space-y-2 mt-2">
                            <li>Loss of profits, data, or goodwill</li>
                            <li>Personal injury or emotional distress</li>
                            <li>Any decisions made based on the Service&apos;s content or AI-generated insights</li>
                            <li>Interruption of service or loss of access</li>
                            <li>Any actions you take or fail to take based on the Service</li>
                        </ul>
                        <p className="text-muted-foreground leading-relaxed mt-4">
                            IN NO EVENT SHALL OUR TOTAL LIABILITY EXCEED THE AMOUNT YOU PAID US, IF ANY, IN THE TWELVE (12) MONTHS PRIOR TO THE CLAIM.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">10. Disclaimer of Warranties</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            THE SERVICE IS PROVIDED &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
                        </p>
                        <p className="text-muted-foreground leading-relaxed mt-2">
                            We do not warrant that the Service will be uninterrupted, error-free, secure, or free of viruses or other harmful components.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">11. Indemnification</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            You agree to indemnify, defend, and hold harmless ReflectRiver and its affiliates, officers, directors, employees, and agents from any claims, damages, losses, liabilities, and expenses (including legal fees) arising out of or related to your use of the Service, your content, or your violation of these Terms.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">12. Termination</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            We reserve the right to suspend or terminate your access to the Service at any time, with or without cause, with or without notice. Upon termination, your right to use the Service will immediately cease. You may also terminate your account at any time through the account settings.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">13. Governing Law and Disputes</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            These Terms shall be governed by and construed in accordance with the laws of the jurisdiction in which ReflectRiver operates, without regard to its conflict of law provisions. Any disputes arising from these Terms or the Service shall be resolved through binding arbitration, except where prohibited by law.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">14. Severability</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            If any provision of these Terms is found to be unenforceable or invalid, that provision shall be limited or eliminated to the minimum extent necessary, and the remaining provisions shall remain in full force and effect.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">15. Entire Agreement</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            These Terms, together with our Privacy Policy, constitute the entire agreement between you and ReflectRiver regarding the Service and supersede all prior agreements and understandings.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-foreground">16. Contact</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            If you have any questions about these Terms, please contact us through the application or our support channels.
                        </p>
                    </section>
                </div>

                <div className="mt-12 pt-8 border-t border-border">
                    <p className="text-sm text-muted-foreground">
                        By using ReflectRiver, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service.
                    </p>
                    <div className="mt-4 flex gap-4">
                        <Link href="/privacy" className="text-sm text-primary hover:underline">
                            Privacy Policy
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
