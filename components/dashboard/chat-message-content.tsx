"use client";

import React from "react";

interface ChatMessageContentProps {
    content: string;
}

export function ChatMessageContent({ content }: ChatMessageContentProps) {
    // Split by **text** or *text*
    // The regex captures the delimiter and content together: (\*{1,2}[^*]+\*{1,2})
    const parts = content.split(/(\*{1,2}[^*]+\*{1,2})/g);

    return (
        <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {parts.map((part, index) => {
                if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
                    return <strong key={index} className="font-bold">{part.slice(2, -2)}</strong>;
                }
                if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
                    return <strong key={index} className="font-bold">{part.slice(1, -1)}</strong>;
                }
                return <span key={index}>{part}</span>;
            })}
        </p>
    );
}
