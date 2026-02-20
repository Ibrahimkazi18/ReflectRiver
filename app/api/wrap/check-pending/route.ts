import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

// GET: Check if there's a pending wrap to generate (month ended but no wrap exists)
export async function GET(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const now = new Date()
        const currentMonth = now.getMonth() + 1
        const currentYear = now.getFullYear()

        // Get the previous month (the one that should have a wrap)
        let targetMonth = currentMonth - 1
        let targetYear = currentYear
        if (targetMonth === 0) {
            targetMonth = 12
            targetYear = currentYear - 1
        }

        const periodStart = `${targetYear}-${String(targetMonth).padStart(2, '0')}-01`
        const lastDay = new Date(targetYear, targetMonth, 0).getDate()
        const periodEnd = `${targetYear}-${String(targetMonth).padStart(2, '0')}-${lastDay}`

        // Check if wrap already exists for last month
        const { data: existingWrap } = await supabase
            .from('mental_health_wraps')
            .select('id')
            .eq('user_id', user.id)
            .eq('wrap_type', 'monthly')
            .eq('period_start', periodStart)
            .single()

        if (existingWrap) {
            // Wrap already exists, no pending
            return NextResponse.json({ pending: null })
        }

        // Check if user has any entries for that month
        const { data: entries, error: entriesError } = await supabase
            .from('journal_entries')
            .select('id')
            .eq('user_id', user.id)
            .gte('entry_date', periodStart)
            .lte('entry_date', periodEnd)
            .limit(1)

        if (entriesError) throw entriesError

        if (!entries || entries.length === 0) {
            // No entries for that month, no wrap to generate
            return NextResponse.json({ pending: null })
        }

        // There's a pending wrap to generate!
        return NextResponse.json({
            pending: {
                month: `${targetYear}-${String(targetMonth).padStart(2, '0')}`,
                year: targetYear,
            }
        })

    } catch (error: any) {
        console.error('Error checking pending wraps:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
