import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

// POST: ermanently delete user account and all data
export async function POST(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        // Check if user has active subscription
        const { data: subscription } = await supabase
            .from('subscriptions')
            .select('*')
            .eq('user_id', user.id)
            .single()

        // Mark subscription as cancelled if active
        if (subscription && ['active', 'trialing'].includes(subscription.status)) {
            await supabase
                .from('subscriptions')
                .update({
                    status: 'cancelled',
                    updated_at: new Date().toISOString()
                })
                .eq('user_id', user.id)
        }

        // Delete all user data
        // Chat messages and conversations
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

        // Journal entries (cascade deletes reflections, highlights, metrics)
        await supabase
            .from('journal_entries')
            .delete()
            .eq('user_id', user.id)

        // User settings
        await supabase
            .from('user_settings')
            .delete()
            .eq('user_id', user.id)

        // Aggregate metrics
        await supabase
            .from('user_aggregate_metrics')
            .delete()
            .eq('user_id', user.id)

        // Subscriptions
        await supabase
            .from('subscriptions')
            .delete()
            .eq('user_id', user.id)

        // Profile
        await supabase
            .from('profiles')
            .delete()
            .eq('id', user.id)

        // Delete auth user (requires admin client)
        const adminClient = createAdminClient()
        const { error: deleteError } = await adminClient.auth.admin.deleteUser(user.id)

        if (deleteError) {
            console.error('Error deleting auth user:', deleteError)
            throw deleteError
        }

        // Sign out
        await supabase.auth.signOut()

        return NextResponse.json({
            success: true,
            message: 'Account deleted successfully'
        })
    } catch (error: any) {
        console.error('Error deleting account:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
