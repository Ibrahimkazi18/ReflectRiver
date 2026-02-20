import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

// GET: List user's chat conversations (last 30 days)
export async function GET(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const { data: conversations, error } = await supabase
            .from('chat_conversations')
            .select('*')
            .eq('user_id', user.id)
            .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
            .order('updated_at', { ascending: false })

        if (error) throw error

        return NextResponse.json({ conversations: conversations || [] })
    } catch (error: any) {
        console.error('Error fetching conversations:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

// POST: Create new conversation
export async function POST(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const body = await request.json()
        const { title, firstMessage } = body

        if (!title || !firstMessage) {
            return NextResponse.json(
                { error: 'title and firstMessage are required' },
                { status: 400 }
            )
        }

        // Create conversation
        const { data: conversation, error: convError } = await supabase
            .from('chat_conversations')
            .insert({
                user_id: user.id,
                title: title.substring(0, 100), // Limit title length
            })
            .select()
            .single()

        if (convError) throw convError

        // Create first message
        const { data: message, error: msgError } = await supabase
            .from('chat_messages')
            .insert({
                conversation_id: conversation.id,
                role: 'user',
                content: firstMessage,
            })
            .select()
            .single()

        if (msgError) throw msgError

        return NextResponse.json({ conversation, message }, { status: 201 })
    } catch (error: any) {
        console.error('Error creating conversation:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

// DELETE: Delete conversation and all messages
export async function DELETE(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const searchParams = request.nextUrl.searchParams
        const conversationId = searchParams.get('id')

        if (!conversationId) {
            return NextResponse.json({ error: 'Conversation ID is required' }, { status: 400 })
        }

        // Delete conversation (cascade will handle messages)
        const { error } = await supabase
            .from('chat_conversations')
            .delete()
            .eq('id', conversationId)
            .eq('user_id', user.id)

        if (error) throw error

        return NextResponse.json({ success: true })
    } catch (error: any) {
        console.error('Error deleting conversation:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
