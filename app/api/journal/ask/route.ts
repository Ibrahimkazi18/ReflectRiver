import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from "@google/generative-ai"
import { generateEmbedding, formatEmbeddingForStorage, getLensEmbeddings, calculateConfidence } from '@/lib/embeddings'
import { getAskJournalChatPrompt } from '@/lib/ai/prompts'
import { checkAndIncrementUsage } from '@/lib/subscription'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "")

interface JournalEntry {
    id: string
    content: string
    created_at: string
    entry_date: string
}

interface RetrievalMeta {
    negative_count: number
    positive_count: number
    recent_count: number
    confidence: "high" | "medium" | "low"
}

// Helper to perform vector similarity search
async function searchByEmbedding(
    supabase: any,
    userId: string,
    embedding: number[],
    limit: number
): Promise<JournalEntry[]> {
    const embeddingStr = formatEmbeddingForStorage(embedding)

    const { data, error } = await supabase.rpc('match_journal_entries', {
        query_embedding: embeddingStr,
        match_user_id: userId,
        match_count: limit
    })

    if (error) {
        console.error("Vector search error:", error)
        return []
    }

    return data || []
}

// POST: Ask a question about your journal
export async function POST(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // TEMPORARY: Disabled subscription and usage checks for testing
    // TODO: Re-enable after fixing webhook subscription creation and running SQL migration
    // const usageCheck = await checkAndIncrementUsage(supabase, user.id, 'ask_journal')
    // if (!usageCheck.allowed) {
    //     return NextResponse.json(
    //         {
    //             error: 'Usage limit exceeded',
    //             message: usageCheck.message,
    //             current: usageCheck.current,
    //             limit: usageCheck.limit,
    //             remaining: usageCheck.remaining
    //         },
    //         { status: usageCheck.limit === 0 ? 403 : 429 }
    //     )
    // }

    try {
        const body = await request.json()
        const { question } = body

        if (!question || typeof question !== 'string') {
            return NextResponse.json(
                { error: 'Question is required' },
                { status: 400 }
            )
        }

        // Get lens embeddings for multi-lens retrieval
        const lensEmbeddings = await getLensEmbeddings()

        // Perform multi-lens retrieval in parallel
        const [negativeResults, positiveResults, recentResults] = await Promise.all([
            // A. Negative/Struggle lens (5 entries)
            searchByEmbedding(supabase, user.id, lensEmbeddings.negative, 5),

            // B. Positive/Contrast lens (3 entries)
            searchByEmbedding(supabase, user.id, lensEmbeddings.positive, 3),

            // C. Recent/Temporal lens (3 entries)
            supabase
                .from('journal_entries')
                .select('id, content, created_at, entry_date')
                .eq('user_id', user.id)
                .order('entry_date', { ascending: false })
                .limit(3)
                .then(({ data }) => data || [])
        ])

        // Merge and deduplicate entries
        const seenIds = new Set<string>()
        const mergedEntries: JournalEntry[] = []

        // Priority: negative → positive → recent
        const allResults = [
            ...negativeResults,
            ...positiveResults,
            ...recentResults
        ]

        for (const entry of allResults) {
            if (!seenIds.has(entry.id) && mergedEntries.length < 15) {
                seenIds.add(entry.id)
                mergedEntries.push(entry)
            }
        }

        // Calculate metadata
        const meta: RetrievalMeta = {
            negative_count: negativeResults.length,
            positive_count: positiveResults.length,
            recent_count: recentResults.length,
            confidence: calculateConfidence(mergedEntries.length)
        }

        // If no entries found
        if (mergedEntries.length === 0) {
            return NextResponse.json({
                answer: "I don't have enough journal entries to help answer your question. Try writing more entries first!",
                entries: [],
                meta: { ...meta, confidence: "low" }
            })
        }

        // Build context from journal entries
        const journalContext = mergedEntries
            .map((entry, i) => `[Entry ${i + 1} - ${entry.entry_date}]:\n${entry.content}`)
            .join("\n\n---\n\n")

        // Generate response using Gemini
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite-preview-06-17" })

        // Generate system prompt using centralized helper
        const systemPrompt = getAskJournalChatPrompt({
            userQuestion: question,
            relevantEntries: mergedEntries.map(e => ({
                id: e.id,
                date: e.entry_date,
                content: e.content
            })),
            // TODO: Add conversation history support in future refactor
            conversationHistory: []
        })

        const result = await model.generateContent(systemPrompt)

        const response = result.response
        const answer = response.text()

        // Return response with cited entries
        return NextResponse.json({
            answer,
            entries: mergedEntries.map(e => ({
                id: e.id,
                content: e.content.substring(0, 200) + (e.content.length > 200 ? "..." : ""),
                entry_date: e.entry_date
            })),
            meta
        })

    } catch (error: any) {
        console.error("Ask journal error:", error)
        return NextResponse.json(
            { error: error.message || "Failed to process question" },
            { status: 500 }
        )
    }
}
