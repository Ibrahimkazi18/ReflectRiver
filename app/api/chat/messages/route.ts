import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { model } from '@/lib/ai/gemini-client'
import { getAskJournalChatPrompt } from '@/lib/ai/prompts'
import { parseDatesFromQuery } from '@/lib/utils/date-parser'
import { checkAskJournalUsage, incrementAskJournalUsage } from '@/lib/subscription'
import { AskJournalMode } from '@/lib/pricing'

// GET: Fetch messages for a conversation
export async function GET(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const conversationId = searchParams.get('conversation_id')

    if (!conversationId) {
        return NextResponse.json({ error: 'conversation_id is required' }, { status: 400 })
    }

    try {
        // Verify user owns this conversation
        const { data: conversation, error: convError } = await supabase
            .from('chat_conversations')
            .select('*')
            .eq('id', conversationId)
            .eq('user_id', user.id)
            .single()

        if (convError || !conversation) {
            return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })
        }

        // Fetch messages
        const { data: messages, error: msgError } = await supabase
            .from('chat_messages')
            .select('*')
            .eq('conversation_id', conversationId)
            .order('created_at', { ascending: true })

        if (msgError) throw msgError

        return NextResponse.json({ messages: messages || [] })
    } catch (error: any) {
        console.error('Error fetching messages:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

// POST: Send message and get AI response
export async function POST(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const body = await request.json()
        const { conversation_id, content, skipUserMessageInsert, mode = 'quick' } = body

        if (!conversation_id || !content) {
            return NextResponse.json(
                { error: 'conversation_id and content are required' },
                { status: 400 }
            )
        }

        // Validate mode
        const validModes: AskJournalMode[] = ['quick', 'deep', 'vent']
        const selectedMode: AskJournalMode = validModes.includes(mode) ? mode : 'quick'

        // Check subscription-based usage limits for the specific mode
        const usageCheck = await checkAskJournalUsage(supabase, user.id, selectedMode)
        if (!usageCheck.allowed) {
            return NextResponse.json(
                {
                    error: 'Usage limit exceeded',
                    message: usageCheck.message,
                    current: usageCheck.current,
                    limit: usageCheck.limit,
                    remaining: usageCheck.remaining
                },
                { status: usageCheck.limit === 0 ? 403 : 429 }
            )
        }

        // Verify user owns this conversation
        const { data: conversation, error: convError } = await supabase
            .from('chat_conversations')
            .select('*')
            .eq('id', conversation_id)
            .eq('user_id', user.id)
            .single()

        if (convError || !conversation) {
            return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })
        }

        let userMessage: any

        // Skip inserting user message if it was already created with the conversation
        if (skipUserMessageInsert) {
            // Fetch the existing user message (the first message created with conversation)
            const { data: existingMessage } = await supabase
                .from('chat_messages')
                .select('*')
                .eq('conversation_id', conversation_id)
                .eq('role', 'user')
                .order('created_at', { ascending: true })
                .limit(1)
                .single()

            userMessage = existingMessage
        } else {
            // Insert user message normally for subsequent messages
            const { data: newMessage, error: userMsgError } = await supabase
                .from('chat_messages')
                .insert({
                    conversation_id,
                    role: 'user',
                    content,
                })
                .select()
                .single()

            if (userMsgError) throw userMsgError
            userMessage = newMessage
        }

        // Fetch conversation history for context
        const { data: history } = await supabase
            .from('chat_messages')
            .select('role, content')
            .eq('conversation_id', conversation_id)
            .neq('id', userMessage.id)
            .order('created_at', { ascending: true })
            .limit(10)

        // Parse dates from user query for date-specific retrieval
        const parsedDates = parseDatesFromQuery(content)
        let dateMatchedEntries: any[] = []

        if (parsedDates.length > 0) {
            console.log('Detected dates in query:', parsedDates)

            // Fetch entries for the specific dates
            const { data: dateEntries } = await supabase
                .from('journal_entries')
                .select('id, content, created_at, entry_date')
                .eq('user_id', user.id)
                .in('entry_date', parsedDates)
                .order('entry_date', { ascending: false })

            dateMatchedEntries = (dateEntries || []).map(e => ({
                id: e.id,
                date: e.entry_date,
                content: e.content,
            }))

            console.log(`Found ${dateMatchedEntries.length} entries for parsed dates`)
        }

        // Multi-lens retrieval using embeddings for balanced context
        let relevantEntries: any[] = []
        let retrievalMeta: { negative_count: number, positive_count: number, recent_count: number, confidence: "high" | "medium" | "low" } = { negative_count: 0, positive_count: 0, recent_count: 0, confidence: 'low' }

        try {
            // Import embedding utilities
            const { getLensEmbeddings, formatEmbeddingForStorage, calculateConfidence } = await import('@/lib/embeddings')
            const lensEmbeddings = await getLensEmbeddings()

            // A. Negative/Struggle lens (5 entries)
            const { data: negativeResults } = await supabase.rpc('match_journal_entries', {
                query_embedding: formatEmbeddingForStorage(lensEmbeddings.negative),
                match_user_id: user.id,
                match_count: 5
            })

            // B. Positive/Contrast lens (3 entries)
            const { data: positiveResults } = await supabase.rpc('match_journal_entries', {
                query_embedding: formatEmbeddingForStorage(lensEmbeddings.positive),
                match_user_id: user.id,
                match_count: 3
            })

            // C. Recent/Temporal lens (3 entries)
            const { data: recentResults } = await supabase
                .from('journal_entries')
                .select('id, content, created_at, entry_date')
                .eq('user_id', user.id)
                .order('entry_date', { ascending: false })
                .limit(3)

            // Merge and deduplicate entries - prioritize date-matched entries
            const seenIds = new Set<string>()

            // First add date-matched entries (highest priority)
            for (const entry of dateMatchedEntries) {
                if (!seenIds.has(entry.id)) {
                    seenIds.add(entry.id)
                    relevantEntries.push(entry)
                }
            }

            // Then add embedding results
            const allResults = [
                ...(negativeResults || []),
                ...(positiveResults || []),
                ...(recentResults || [])
            ]

            for (const entry of allResults) {
                if (!seenIds.has(entry.id) && relevantEntries.length < 15) {
                    seenIds.add(entry.id)
                    relevantEntries.push({
                        id: entry.id,
                        date: entry.entry_date,
                        content: entry.content,
                    })
                }
            }

            retrievalMeta = {
                negative_count: negativeResults?.length || 0,
                positive_count: positiveResults?.length || 0,
                recent_count: recentResults?.length || 0,
                confidence: calculateConfidence(relevantEntries.length)
            }

            console.log('Multi-lens retrieval:', retrievalMeta)
        } catch (embeddingError) {
            // Fallback to simple date-based retrieval if embeddings fail
            console.warn('Embedding retrieval failed, using fallback:', embeddingError)
            const { data: entries } = await supabase
                .from('journal_entries')
                .select('id, entry_date, content')
                .eq('user_id', user.id)
                .order('entry_date', { ascending: false })
                .limit(10)

            relevantEntries = (entries || []).map(e => ({
                id: e.id,
                date: e.entry_date,
                content: e.content,
            }))
        }

        // Check if user has any journal entries
        if (relevantEntries.length === 0) {
            const { data: assistantMessage } = await supabase
                .from('chat_messages')
                .insert({
                    conversation_id,
                    role: 'assistant',
                    content: "I'd love to help you explore your journal, but it looks like you haven't written any entries yet. Start journaling to give me something to work with, and then I'll be able to answer questions about your thoughts, patterns, and experiences!",
                    context_entries: [],
                })
                .select()
                .single()

            return NextResponse.json({
                userMessage,
                assistantMessage,
                remaining: usageCheck.remaining
            })
        }

        // Generate AI response
        const prompt = getAskJournalChatPrompt({
            userQuestion: content,
            relevantEntries,
            conversationHistory: history || [],
            mode: selectedMode,
        })

        const result = await model.generateContent(prompt)
        const aiResponse = result.response.text()

        // Store assistant response with context
        const contextEntryIds = relevantEntries.map(e => e.id)

        const { data: assistantMessage, error: aiMsgError } = await supabase
            .from('chat_messages')
            .insert({
                conversation_id,
                role: 'assistant',
                content: aiResponse,
                context_entries: contextEntryIds,
            })
            .select()
            .single()

        if (aiMsgError) throw aiMsgError

        // Increment usage after successful response
        const newCount = await incrementAskJournalUsage(supabase, user.id, selectedMode)
        const remaining = typeof usageCheck.limit === 'number' 
            ? usageCheck.limit - newCount 
            : 'unlimited'

        // Update conversation timestamp
        await supabase
            .from('chat_conversations')
            .update({ updated_at: new Date().toISOString() })
            .eq('id', conversation_id)

        return NextResponse.json({
            userMessage,
            assistantMessage,
            remaining,
            mode: selectedMode
        })
    } catch (error: any) {
        console.error('Error sending message:', error)
        return NextResponse.json(
            { error: error.message || 'Failed to send message' },
            { status: 500 }
        )
    }
}
