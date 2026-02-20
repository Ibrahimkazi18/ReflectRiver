"use client";

import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
    {
        question: "What is ReflectRiver?",
        answer: "ReflectRiver is an AI-powered journaling companion that helps you understand your mental health patterns. Write daily entries, and our AI provides thoughtful reflections, tracks your emotional trends, and generates personalized insights to support your well-being journey."
    },
    {
        question: "Is my journal data private and secure?",
        answer: "Absolutely. Your privacy is our top priority. All data is encrypted in transit and at rest, stored with row-level security so only you can access your entries. We never sell your data or share it with third parties. You can export or delete your data at any time."
    },
    {
        question: "Is ReflectRiver a replacement for therapy?",
        answer: "No. ReflectRiver is a self-reflection tool, not a substitute for professional mental health care. Our AI provides supportive reflections and pattern recognition, but it's not therapy or medical advice. If you're struggling, please reach out to a licensed mental health professional."
    },
    {
        question: "How does the AI reflection work?",
        answer: "When you save a journal entry, our AI analyzes your writing to provide a warm, therapist-like reflection. It identifies emotional patterns, tracks mental health metrics over time, and offers gentle observations - all while respecting your privacy and autonomy."
    },
    {
        question: "What are Mental Health Wraps?",
        answer: "Wraps are personalized monthly and yearly summaries of your mental health journey. They highlight patterns, track metric changes over time, identify recurring themes, and celebrate your progress. Think of it as a Spotify Wrapped, but for your mind."
    },
    {
        question: "Can I use ReflectRiver for free?",
        answer: "Yes! ReflectRiver offers a free tier with essential journaling features. Premium features like advanced AI insights, unlimited wraps, and priority support are available with a paid subscription."
    },
    {
        question: "How often should I journal?",
        answer: "There's no right or wrong frequency - journal when it feels right for you. However, consistent journaling (even a few sentences daily) helps our AI better understand your patterns and provide more meaningful insights over time."
    },
    {
        question: "Can I export my journal entries?",
        answer: "Yes! You have full ownership of your data. You can export all your journal entries and insights at any time through the settings page. Your data belongs to you."
    },
];

export function FAQ() {
    return (
        <section id="faq" className="py-24 px-4 bg-background">
            <div className="max-w-3xl mx-auto">
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-bold text-foreground font-heading mb-4">
                        Frequently Asked Questions
                    </h2>
                    <p className="text-muted-foreground text-lg">
                        Everything you need to know about ReflectRiver
                    </p>
                </div>

                <Accordion type="single" collapsible className="w-full space-y-4">
                    {faqs.map((faq, index) => (
                        <AccordionItem
                            key={index}
                            value={`item-${index}`}
                            className="bg-card border border-border rounded-xl px-6 data-[state=open]:shadow-lg transition-shadow"
                        >
                            <AccordionTrigger className="text-left text-foreground font-medium hover:no-underline py-5">
                                {faq.question}
                            </AccordionTrigger>
                            <AccordionContent className="text-muted-foreground pb-5">
                                {faq.answer}
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </div>
        </section>
    );
}
