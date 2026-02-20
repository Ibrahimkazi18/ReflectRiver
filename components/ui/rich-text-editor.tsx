"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import CharacterCount from "@tiptap/extension-character-count";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const MAX_CHARACTERS = 2000;

interface RichTextEditorProps {
    content: string;
    onChange: (content: string) => void;
    onCharacterCount?: (count: number) => void;
    onCharacterTyped?: (char: string) => void;
    placeholder?: string;
    className?: string;
    autoFocus?: boolean;
    showCharacterLimit?: boolean;
}

export function RichTextEditor({
    content,
    onChange,
    onCharacterCount,
    onCharacterTyped,
    placeholder = "Start writing...",
    className,
    autoFocus = false,
    showCharacterLimit = true,
}: RichTextEditorProps) {
    const [characterCount, setCharacterCount] = useState(0);
    const [lastLength, setLastLength] = useState(0);

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: false,
                codeBlock: false,
                code: false,
                blockquote: false,
                horizontalRule: false,
                bold: false,
                italic: false,
                bulletList: false,
                orderedList: false,
                listItem: false,
            }),
            Placeholder.configure({
                placeholder,
            }),
            CharacterCount.configure({
                limit: MAX_CHARACTERS,
            }),
        ],
        content,
        immediatelyRender: false,
        editorProps: {
            attributes: {
                class: cn(
                    "prose prose-sm dark:prose-invert max-w-none focus:outline-none min-h-[400px] text-lg leading-relaxed text-foreground",
                    "[&_p]:my-2",
                    "[&_.is-editor-empty:first-child::before]:text-muted-foreground",
                    "[&_.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]",
                    "[&_.is-editor-empty:first-child::before]:float-left",
                    "[&_.is-editor-empty:first-child::before]:h-0",
                    "[&_.is-editor-empty:first-child::before]:pointer-events-none",
                ),
            },
        },
        onUpdate: ({ editor }) => {
            const text = editor.getText();
            onChange(text);

            const count = editor.storage.characterCount.characters();
            setCharacterCount(count);
            onCharacterCount?.(count);

            // Detect newly typed character
            if (text.length > lastLength) {
                const newChar = text.charAt(text.length - 1);
                // Only trigger for visible characters (not spaces/newlines)
                if (newChar && newChar.trim()) {
                    onCharacterTyped?.(newChar);
                }
            }
            setLastLength(text.length);
        },
        autofocus: autoFocus,
    });

    useEffect(() => {
        if (editor && content !== editor.getText()) {
            editor.commands.setContent(content);
            const count = editor.storage.characterCount?.characters() || 0;
            setCharacterCount(count);
        }
    }, [content, editor]);

    if (!editor) {
        return null;
    }

    const percentage = Math.min((characterCount / MAX_CHARACTERS) * 100, 100);
    const isNearLimit = characterCount >= MAX_CHARACTERS * 0.9;
    const isAtLimit = characterCount >= MAX_CHARACTERS;

    return (
        <div className={cn("h-full flex flex-col", className)}>
            <div className="flex-1 overflow-auto px-6 pt-4">
                <EditorContent editor={editor} />
            </div>

            {showCharacterLimit && (
                <div className="sticky bottom-0 left-0 right-0 p-4 bg-card border-t border-border space-y-2">
                    {/* Progress bar */}
                    <div className="h-2 bg-muted rounded-full overflow-hidden relative" id="character-progress-bar">
                        <div
                            className={cn(
                                "h-full transition-all duration-300 ease-out",
                                isAtLimit ? "bg-destructive" : isNearLimit ? "bg-orange-500" : "bg-primary"
                            )}
                            style={{ width: `${percentage}%` }}
                        />
                    </div>

                    {/* Character count */}
                    <div className="flex justify-between items-center text-xs">
                        <span className={cn(
                            "transition-colors",
                            isAtLimit ? "text-destructive font-medium" : isNearLimit ? "text-orange-400" : "text-muted-foreground"
                        )}>
                            {isAtLimit ? "Character limit reached" : isNearLimit ? "Almost at limit" : ""}
                        </span>
                        <span className={cn(
                            "font-mono",
                            isAtLimit ? "text-destructive font-medium" : isNearLimit ? "text-orange-400" : "text-muted-foreground"
                        )}>
                            {characterCount} / {MAX_CHARACTERS}
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}


