import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export interface Notification {
    id: string
    user_id: string
    type: 'wrap_ready' | 'streak_milestone' | 'weekly_summary' | 'system'
    title: string
    message: string
    link?: string
    is_read: boolean
    created_at: string
}

// GET: Fetch user's notifications
export async function GET(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const unreadOnly = searchParams.get('unread') === 'true'

    try {
        let query = supabase
            .from('user_notifications')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(20)

        if (unreadOnly) {
            query = query.eq('is_read', false)
        }

        const { data: notifications, error } = await query

        if (error) throw error

        // Count unread notifications
        const { count: unreadCount } = await supabase
            .from('user_notifications')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', user.id)
            .eq('is_read', false)

        return NextResponse.json({
            notifications: notifications || [],
            unread_count: unreadCount || 0
        })
    } catch (error: any) {
        console.error('Error fetching notifications:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

// PATCH: Mark notification(s) as read
export async function PATCH(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const body = await request.json()
        const { notification_id, mark_all } = body

        if (mark_all) {
            // Mark all as read
            const { error } = await supabase
                .from('user_notifications')
                .update({ is_read: true })
                .eq('user_id', user.id)
                .eq('is_read', false)

            if (error) throw error
        } else if (notification_id) {
            // Mark single notification as read
            const { error } = await supabase
                .from('user_notifications')
                .update({ is_read: true })
                .eq('id', notification_id)
                .eq('user_id', user.id)

            if (error) throw error
        } else {
            return NextResponse.json({ error: 'notification_id or mark_all required' }, { status: 400 })
        }

        return NextResponse.json({ success: true })
    } catch (error: any) {
        console.error('Error updating notifications:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
