import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

// POST: Reset all journal data (keep account)
export async function POST(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        // Delete chat messages and conversations
        const { data: conversations } = await supabase
            .from('chat_conversations')
            .select('id')
            .eq('user_id', user.id)

        if (conversations) {
            for (const conv of conversations) {
                await supabase
                    .from('chat_messages')
                    .delete()
                    .eq('conversation_id', conv.id)
            }

            await supabase
                .from('chat_conversations')
                .delete()
                .eq('user_id', user.id)
        }

        // Delete journal entries (cascade will handle reflections, highlights, metrics)
        await supabase
            .from('journal_entries')
            .delete()
            .eq('user_id', user.id)

        // Reset aggregate metrics
        await supabase
            .from('user_aggregate_metrics')
            .delete()
            .eq('user_id', user.id)

        return NextResponse.json({
            success: true,
            message: 'All journal data has been reset successfully'
        })
    } catch (error: any) {
        console.error('Error resetting journal:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
