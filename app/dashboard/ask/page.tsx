"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Sheet,
    SheetContent,
    SheetTrigger,
    SheetTitle,
} from "@/components/ui/sheet";
import { MessageCircle, Send, Sparkles, User, Plus, Trash2, Loader2, Search, MoreHorizontal, PenSquare, Menu, Zap, Brain, Ear } from "lucide-react";
import { toast } from "sonner";
import { ChatMessageContent } from "@/components/dashboard/chat-message-content";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

interface Conversation {
    id: string;
    title: string;
    created_at: string;
    updated_at: string;
}

interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
    created_at: string;
}

const exampleQuestions = [
    "What happened on May 5th?",
    "Why am I feeling this way?",
    "Why do I keep failing to hold promises?",
    "What patterns have you noticed in my stress levels?",
    "When was I happiest this month?",
];

export default function AskJournalPage() {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [reflectMode, setReflectMode] = useState<"quick" | "deep" | "vent">("quick");
    const scrollRef = useRef<HTMLDivElement>(null);

    // Filter conversations based on search query
    const filteredConversations = useMemo(() => {
        if (!searchQuery.trim()) return conversations;
        return conversations.filter(conv =>
            conv.title.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [conversations, searchQuery]);

    // Fetch conversations on mount
    useEffect(() => {
        fetchConversations();
    }, []);

    // Scroll to bottom when new messages arrive
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const fetchConversations = async () => {
        try {
            const response = await fetch("/api/chat/conversations");
            if (!response.ok) {
                if (response.status === 401) {
                    toast.error("Please log in to use Ask Journal");
                    return;
                }
                throw new Error("Failed to fetch conversations");
            }
            const data = await response.json();
            setConversations(data.conversations || []);
        } catch (error) {
            console.error("Error fetching conversations:", error);
            toast.error("Failed to load conversations");
        } finally {
            setIsLoading(false);
        }
    };

    const fetchMessages = async (conversationId: string) => {
        try {
            const response = await fetch(`/api/chat/messages?conversation_id=${conversationId}`);
            if (!response.ok) throw new Error("Failed to fetch messages");
            const data = await response.json();
            setMessages(data.messages || []);
        } catch (error) {
            console.error("Error fetching messages:", error);
            toast.error("Failed to load messages");
        }
    };

    const handleConversationSelect = async (conversation: Conversation) => {
        setActiveConversation(conversation);
        setMessages([]);
        await fetchMessages(conversation.id);
    };

    const handleNewConversation = () => {
        setActiveConversation(null);
        setMessages([]);
        setInput("");
    };

    const handleDeleteConversation = async (conversationId: string) => {
        setIsDeleting(true);
        try {
            const response = await fetch(`/api/chat/conversations?id=${conversationId}`, {
                method: "DELETE",
            });
            if (!response.ok) throw new Error("Failed to delete conversation");

            toast.success("Conversation deleted");
            if (activeConversation?.id === conversationId) {
                setActiveConversation(null);
                setMessages([]);
            }
            await fetchConversations();
        } catch (error) {
            console.error("Error deleting conversation:", error);
            toast.error("Failed to delete conversation");
        } finally {
            setIsDeleting(false);
            setDeleteConfirmId(null);
        }
    };

    const handleSend = async () => {
        if (!input.trim() || isSending) return;

        const userMessage = input.trim();
        setInput("");
        setIsSending(true);

        // Optimistically add user message
        const tempUserMessage: Message = {
            id: `temp-${Date.now()}`,
            role: "user",
            content: userMessage,
            created_at: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, tempUserMessage]);

        try {
            let conversationId = activeConversation?.id;
            let isNewConversation = false;

            // Create new conversation if needed
            if (!conversationId) {
                isNewConversation = true;
                const createResponse = await fetch("/api/chat/conversations", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        title: userMessage.substring(0, 50),
                        firstMessage: userMessage,
                    }),
                });

                if (!createResponse.ok) throw new Error("Failed to create conversation");
                const createData = await createResponse.json();
                conversationId = createData.conversation.id;
                setActiveConversation(createData.conversation);
                await fetchConversations();

                // Update temp message with real one from creation
                setMessages([createData.message]);
            }

            // Send message and get AI response
            const response = await fetch("/api/chat/messages", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    conversation_id: conversationId,
                    content: userMessage,
                    mode: reflectMode,
                    // Skip inserting user message if it was already created with the conversation
                    skipUserMessageInsert: isNewConversation,
                }),
            });

            if (!response.ok) {
                if (response.status === 429) {
                    const data = await response.json();
                    toast.error(data.message || "Rate limit exceeded");
                    return;
                }
                throw new Error("Failed to send message");
            }

            const data = await response.json();

            // Replace temp message and add AI response
            // For new conversations, the user message is already set from createData.message
            // so we only add the assistant response
            setMessages((prev) => {
                const filtered = prev.filter((m) => !m.id.startsWith("temp-"));
                if (isNewConversation) {
                    // For new conversations, only add the assistant response
                    return [...filtered, data.assistantMessage];
                }
                // For existing conversations, add both user and assistant messages
                return [...filtered, data.userMessage, data.assistantMessage];
            });

            if (data.remaining !== undefined) {
                toast.info(`${data.remaining} questions remaining this month`);
            }
        } catch (error) {
            console.error("Error sending message:", error);
            toast.error("Failed to send message");
            // Remove temp message on error
            setMessages((prev) => prev.filter((m) => !m.id.startsWith("temp-")));
        } finally {
            setIsSending(false);
        }
    };

    const handleExampleClick = (question: string) => {
        setInput(question);
    };

    return (
        <div className="h-[calc(100vh-8rem)] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex-shrink-0 mb-3 sm:mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div className="min-w-0 flex-1">
                    <h1 className="text-2xl sm:text-3xl font-bold font-heading text-foreground truncate">
                        Ask Journal
                    </h1>
                    <p className="text-sm sm:text-base text-muted-foreground mt-1">
                        Have a conversation with your journal. Ask questions about your life.
                    </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                    {/* Mobile Menu Trigger */}
                    <div className="lg:hidden">
                        <Sheet>
                            <SheetTrigger asChild>
                                <Button variant="outline" size="icon">
                                    <Menu className="w-4 h-4" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="left" className="p-0 w-80">
                                <div className="h-full flex flex-col">
                                    <div className="p-4 border-b border-border">
                                        <SheetTitle className="font-semibold">Chat History</SheetTitle>
                                    </div>
                                    <div className="p-2 border-b border-border">
                                        <Button
                                            onClick={() => {
                                                handleNewConversation();
                                                // Close sheet ideally, but standard sheet doesn't expose close ref easily without controllable state
                                                // For now user clicks outside or manually closes
                                            }}
                                            variant="ghost"
                                            className="w-full justify-start gap-3 h-10 px-3"
                                        >
                                            <PenSquare className="w-4 h-4" />
                                            <span>New chat</span>
                                        </Button>
                                    </div>
                                    <div className="p-2 border-b border-border">
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                            <Input
                                                type="text"
                                                placeholder="Search chats..."
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                className="pl-9 h-9 bg-muted/50 border-0"
                                            />
                                        </div>
                                    </div>
                                    <ScrollArea className="flex-1">
                                        <div className="p-2">
                                            {isLoading ? (
                                                Array.from({ length: 3 }).map((_, i) => (
                                                    <Skeleton key={i} className="h-10 w-full mb-1" />
                                                ))
                                            ) : filteredConversations.length === 0 ? (
                                                <p className="text-xs text-muted-foreground text-center py-4">
                                                    {searchQuery ? "No matching chats" : "No conversations yet"}
                                                </p>
                                            ) : (
                                                filteredConversations.map((conv) => (
                                                    <div
                                                        key={conv.id}
                                                        className={`group flex items-center px-3 py-2 rounded-lg cursor-pointer transition-all mb-0.5 ${activeConversation?.id === conv.id
                                                            ? "bg-muted"
                                                            : "hover:bg-amber-100/50 dark:hover:bg-amber-500/20"
                                                            }`}
                                                        onClick={() => handleConversationSelect(conv)}
                                                    >
                                                        <span className="text-sm text-foreground flex-1" title={conv.title}>
                                                            {conv.title.length > 24 ? conv.title.slice(0, 24) + "..." : conv.title}
                                                        </span>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </ScrollArea>
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>

                    <Button onClick={handleNewConversation} variant="outline" className="gap-2">
                        <Plus className="w-4 h-4" />
                        <span className="hidden sm:inline">New Chat</span>
                    </Button>
                </div>
            </div>

            <div className="flex-1 flex gap-4 min-h-0 overflow-hidden">
                {/* Conversation Sidebar - Desktop */}
                <div className="w-64 flex-shrink-0 hidden lg:flex flex-col max-h-full bg-card border border-border rounded-xl overflow-hidden">
                    {/* New Chat Button */}
                    <div className="p-2 border-b border-border">
                        <Button
                            onClick={handleNewConversation}
                            variant="ghost"
                            className="w-full justify-start gap-3 h-10 px-3"
                        >
                            <PenSquare className="w-4 h-4" />
                            <span>New chat</span>
                        </Button>
                    </div>

                    {/* Search Input */}
                    <div className="p-2 border-b border-border">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                type="text"
                                placeholder="Search chats..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-9 h-9 bg-muted/50 border-0"
                            />
                        </div>
                    </div>

                    {/* Conversations List */}
                    <ScrollArea className="flex-1">
                        <div className="p-2">
                            {isLoading ? (
                                Array.from({ length: 3 }).map((_, i) => (
                                    <Skeleton key={i} className="h-10 w-full mb-1" />
                                ))
                            ) : filteredConversations.length === 0 ? (
                                <p className="text-xs text-muted-foreground text-center py-4">
                                    {searchQuery ? "No matching chats" : "No conversations yet"}
                                </p>
                            ) : (
                                filteredConversations.map((conv) => (
                                    <div
                                        key={conv.id}
                                        className={`group flex items-center px-3 py-2 rounded-lg cursor-pointer transition-all mb-0.5 ${activeConversation?.id === conv.id
                                            ? "bg-muted"
                                            : "hover:bg-amber-100/50 dark:hover:bg-amber-500/20"
                                            }`}
                                        onClick={() => handleConversationSelect(conv)}
                                    >
                                        <span className="text-sm text-foreground flex-1" title={conv.title}>
                                            {conv.title.length > 24 ? conv.title.slice(0, 24) + "..." : conv.title}
                                        </span>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="w-6 h-6 opacity-0 group-hover:opacity-100 flex-shrink-0"
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="w-40">
                                                <DropdownMenuItem
                                                    className="text-destructive focus:text-destructive cursor-pointer"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setDeleteConfirmId(conv.id);
                                                    }}
                                                >
                                                    <Trash2 className="w-4 h-4 mr-2" />
                                                    Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                ))
                            )}
                        </div>
                    </ScrollArea>
                </div>

                {/* Chat Container */}
                <Card className="flex-1 flex flex-col min-h-0 overflow-hidden">
                    <CardContent className="flex-1 p-0 flex flex-col min-h-0 overflow-hidden">
                        {/* Messages Area */}
                        <ScrollArea className="flex-1 min-h-0" ref={scrollRef}>
                            <div className="p-4 sm:p-6">
                                {messages.length === 0 && !activeConversation ? (
                                    <div className="h-full flex flex-col items-center justify-center text-center py-12">
                                        <div className="w-16 h-16 rounded-2xl bg-slate-900/10 dark:bg-blue-500/20 flex items-center justify-center mb-4">
                                            <MessageCircle className="w-8 h-8 text-slate-900 dark:text-blue-400" />
                                        </div>
                                        <h3 className="text-xl font-semibold text-foreground mb-2">
                                            Start a Conversation
                                        </h3>
                                        <p className="text-muted-foreground max-w-md mb-6">
                                            Ask questions about your journal entries, patterns, or
                                            anything you&apos;d like to understand about yourself.
                                        </p>

                                        {/* Example Questions */}
                                        <div className="flex flex-wrap gap-2 justify-center max-w-lg">
                                            {exampleQuestions.map((question) => (
                                                <button
                                                    key={question}
                                                    onClick={() => handleExampleClick(question)}
                                                    className="px-4 py-2 text-xs sm:text-sm bg-card border border-border rounded-full hover:border-slate-900/50 dark:hover:border-blue-400/50 hover:bg-slate-900/5 dark:hover:bg-blue-500/10 transition-all text-muted-foreground hover:text-foreground"
                                                >
                                                    {question}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        {messages.map((message) => (
                                            <div
                                                key={message.id}
                                                className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"
                                                    }`}
                                            >
                                                {message.role === "assistant" && (
                                                    <div className="hidden sm:flex w-8 h-8 rounded-lg bg-slate-900/10 dark:bg-blue-500/20 items-center justify-center flex-shrink-0">
                                                        <Sparkles className="w-4 h-4 text-slate-900 dark:text-blue-400" />
                                                    </div>
                                                )}
                                                <div
                                                    className={`max-w-[85%] sm:max-w-[70%] rounded-2xl px-4 py-3 ${message.role === "user"
                                                        ? "bg-slate-900 dark:bg-blue-500 text-stone-50 dark:text-blue-50"
                                                        : "bg-card border border-border"
                                                        }`}>
                                                    <ChatMessageContent content={message.content} />
                                                </div>
                                                {
                                                    message.role === "user" && (
                                                        <div className="hidden sm:flex w-8 h-8 rounded-lg bg-secondary items-center justify-center flex-shrink-0">
                                                            <User className="w-4 h-4 text-secondary-foreground" />
                                                        </div>
                                                    )
                                                }
                                            </div>
                                        ))}
                                        {isSending && (
                                            <div className="flex gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-slate-900/10 dark:bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                                                    <Sparkles className="w-4 h-4 text-slate-900 dark:text-blue-400 animate-pulse" />
                                                </div>
                                                <div className="bg-card border border-border rounded-2xl px-4 py-3">
                                                    <div className="flex gap-1">
                                                        <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" />
                                                        <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:0.2s]" />
                                                        <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:0.4s]" />
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </ScrollArea>

                        {/* Input Area - Always visible at bottom */}
                        <div className="flex-shrink-0 p-4 border-t border-border bg-card">
                            <div className="flex flex-col gap-3">
                                {/* Mode Selector */}
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-medium text-muted-foreground mr-1">Mode:</span>
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button
                                                    variant={reflectMode === "quick" ? "secondary" : "ghost"}
                                                    size="icon"
                                                    className={`h-8 w-8 rounded-lg border ${reflectMode === "quick" ? "bg-slate-900/10 dark:bg-blue-500/20 text-slate-900 dark:text-blue-400 border-slate-900/20 dark:border-blue-400/20" : "text-muted-foreground hover:text-foreground border-border"}`}
                                                    onClick={() => setReflectMode("quick")}
                                                >
                                                    <Zap className="w-4 h-4" />
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent side="top">
                                                <p className="font-semibold">Quick Reflect</p>
                                                <p className="text-xs text-muted-foreground">Standard insightful response</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>

                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button
                                                    variant={reflectMode === "deep" ? "secondary" : "ghost"}
                                                    size="icon"
                                                    className={`h-8 w-8 rounded-lg border ${reflectMode === "deep" ? "bg-violet-500/10 text-violet-500 border-violet-500/20" : "text-muted-foreground hover:text-foreground border-border"}`}
                                                    onClick={() => setReflectMode("deep")}
                                                >
                                                    <Brain className="w-4 h-4" />
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent side="top">
                                                <p className="font-semibold text-violet-500">Deep Reflect</p>
                                                <p className="text-xs text-muted-foreground">Detailed, analytical, philosophical</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>

                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button
                                                    variant={reflectMode === "vent" ? "secondary" : "ghost"}
                                                    size="icon"
                                                    className={`h-8 w-8 rounded-lg border ${reflectMode === "vent" ? "bg-rose-500/10 text-rose-500 border-rose-500/20" : "text-muted-foreground hover:text-foreground border-border"}`}
                                                    onClick={() => setReflectMode("vent")}
                                                >
                                                    <Ear className="w-4 h-4" />
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent side="top">
                                                <p className="font-semibold text-rose-500">Vent Mode</p>
                                                <p className="text-xs text-muted-foreground">Just listening. No advice.</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                </div>
                                
                                <div className="flex gap-3">
                                    <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && handleSend()}
                                    placeholder="Ask about your journal..."
                                    className="flex-1 px-4 py-3 bg-muted/50 border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm sm:text-base"
                                    disabled={isSending}
                                />
                                <Button
                                    size="icon"
                                    className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl"
                                    onClick={handleSend}
                                    disabled={!input.trim() || isSending}
                                >
                                    {isSending ? (
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <Send className="w-5 h-5" />
                                    )}
                                </Button>
                            </div>
                        </div>
                    </div>
                </CardContent>
                </Card>
            </div>

            {/* Delete Confirmation Dialog */}
            <Dialog open={!!deleteConfirmId} onOpenChange={(open) => !open && setDeleteConfirmId(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Conversation</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this conversation? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeleteConfirmId(null)}
                            disabled={isDeleting}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => deleteConfirmId && handleDeleteConversation(deleteConfirmId)}
                            disabled={isDeleting}
                            className="gap-2 hover:bg-destructive/90 transition-all"
                        >
                            {isDeleting ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Deleting...
                                </>
                            ) : (
                                <>
                                    <Trash2 className="w-4 h-4" />
                                    Delete
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div >
    );
}
