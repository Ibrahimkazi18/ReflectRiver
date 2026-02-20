import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

// GET: Fetch user theme setting
export async function GET(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const { data: settings, error } = await supabase
            .from('user_settings')
            .select('*')
            .eq('user_id', user.id)
            .single()

        if (error && error.code !== 'PGRST116') {
            throw error
        }

        return NextResponse.json({
            theme: settings?.theme || 'dark'
        })
    } catch (error: any) {
        console.error('Error fetching theme:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

// PUT: Update user theme setting
export async function PUT(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const body = await request.json()
        const { theme } = body

        if (!theme || !['dark', 'light'].includes(theme)) {
            return NextResponse.json(
                { error: 'Invalid theme value. Must be "dark" or "light"' },
                { status: 400 }
            )
        }

        const { data: settings, error } = await supabase
            .from('user_settings')
            .upsert({
                user_id: user.id,
                theme,
                updated_at: new Date().toISOString(),
            }, {
                onConflict: 'user_id'
            })
            .select()
            .single()

        if (error) throw error

        return NextResponse.json({ settings })
    } catch (error: any) {
        console.error('Error updating theme:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
