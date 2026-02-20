import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

// GET: Fetch wraps (single or list)
export async function GET(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const wrapId = searchParams.get('id')
    const type = searchParams.get('type') // 'monthly' | 'yearly'
    const list = searchParams.get('list') === 'true'

    try {
        if (wrapId) {
            // Fetch single wrap by ID
            const { data: wrap, error } = await supabase
                .from('mental_health_wraps')
                .select('*')
                .eq('id', wrapId)
                .eq('user_id', user.id)
                .single()

            if (error && error.code !== 'PGRST116') throw error

            return NextResponse.json({ wrap })
        }

        if (list) {
            // Fetch list of wraps
            let query = supabase
                .from('mental_health_wraps')
                .select('id, wrap_type, period_label, period_start, period_end, entry_count, created_at')
                .eq('user_id', user.id)
                .order('period_start', { ascending: false })

            if (type) {
                query = query.eq('wrap_type', type)
            }

            const { data: wraps, error } = await query

            if (error) throw error

            return NextResponse.json({ wraps: wraps || [] })
        }

        // Default: fetch most recent wrap
        const { data: wrap, error } = await supabase
            .from('mental_health_wraps')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(1)
            .single()

        if (error && error.code !== 'PGRST116') throw error

        return NextResponse.json({ wrap })

    } catch (error: any) {
        console.error('Error fetching wraps:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

// POST: Save user reflection on a wrap
export async function POST(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const body = await request.json()
        const { wrap_id, reflection } = body

        if (!wrap_id || !reflection) {
            return NextResponse.json(
                { error: 'wrap_id and reflection are required' },
                { status: 400 }
            )
        }

        // First fetch the existing wrap
        const { data: existingWrap, error: fetchError } = await supabase
            .from('mental_health_wraps')
            .select('content')
            .eq('id', wrap_id)
            .eq('user_id', user.id)
            .single()

        if (fetchError) throw fetchError

        // Update content with user reflection
        const updatedContent = {
            ...existingWrap.content,
            user_reflection: reflection,
        }

        // Save updated wrap
        const { data: wrap, error: updateError } = await supabase
            .from('mental_health_wraps')
            .update({
                content: updatedContent,
                updated_at: new Date().toISOString(),
            })
            .eq('id', wrap_id)
            .eq('user_id', user.id)
            .select()
            .single()

        if (updateError) throw updateError

        return NextResponse.json({ wrap, success: true })

    } catch (error: any) {
        console.error('Error saving reflection:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

// GET available periods for wrap generation
export async function OPTIONS(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        // Get date range of user's entries
        const { data: entries, error } = await supabase
            .from('journal_entries')
            .select('entry_date')
            .eq('user_id', user.id)
            .order('entry_date', { ascending: true })

        if (error) throw error

        if (!entries || entries.length === 0) {
            return NextResponse.json({
                available_months: [],
                available_years: [],
                message: 'No journal entries yet'
            })
        }

        // Calculate available months and years
        const dates = entries.map(e => new Date(e.entry_date))
        const months = new Set<string>()
        const years = new Set<number>()

        dates.forEach(date => {
            const year = date.getFullYear()
            const month = date.getMonth() + 1
            months.add(`${year}-${month.toString().padStart(2, '0')}`)
            years.add(year)
        })

        return NextResponse.json({
            available_months: Array.from(months).sort().reverse(),
            available_years: Array.from(years).sort().reverse(),
        })

    } catch (error: any) {
        console.error('Error fetching available periods:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
