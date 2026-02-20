import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { model } from '@/lib/ai/gemini-client'
import { getMonthlyWrapPrompt, getYearlyWrapPrompt } from '@/lib/ai/wrap-prompts'
import { WrapGenerationInput, MonthlyWrapContent, YearlyWrapContent } from '@/lib/supabase/wraps'

// POST: Generate a new wrap for a period
export async function POST(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const body = await request.json()
        const { type, year, month } = body // type: 'monthly' | 'yearly'

        if (!type || !year) {
            return NextResponse.json(
                { error: 'type and year are required' },
                { status: 400 }
            )
        }

        if (type === 'monthly' && month === undefined) {
            return NextResponse.json(
                { error: 'month is required for monthly wraps' },
                { status: 400 }
            )
        }

        // Calculate period dates
        let periodStart: string
        let periodEnd: string
        let periodLabel: string

        if (type === 'monthly') {
            const startDate = new Date(year, month - 1, 1)
            const endDate = new Date(year, month, 0) // Last day of month
            periodStart = startDate.toISOString().split('T')[0]
            periodEnd = endDate.toISOString().split('T')[0]
            periodLabel = startDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
        } else {
            periodStart = `${year}-01-01`
            periodEnd = `${year}-12-31`
            periodLabel = year.toString()
        }

        // Check if wrap already exists
        const { data: existingWrap } = await supabase
            .from('mental_health_wraps')
            .select('*')
            .eq('user_id', user.id)
            .eq('wrap_type', type)
            .eq('period_start', periodStart)
            .single()

        if (existingWrap) {
            return NextResponse.json({
                wrap: existingWrap,
                is_new: false,
                message: 'Wrap already exists for this period'
            })
        }

        // Fetch journal entries for the period
        const { data: entries, error: entriesError } = await supabase
            .from('journal_entries')
            .select(`
                id,
                entry_date,
                content,
                ai_reflections(emotional_summary),
                mental_metrics(mental_health, stress, happiness, accountability, burnout_risk)
            `)
            .eq('user_id', user.id)
            .gte('entry_date', periodStart)
            .lte('entry_date', periodEnd)
            .order('entry_date', { ascending: true })

        if (entriesError) throw entriesError

        const entryCount = entries?.length || 0
        const isSparseData = type === 'monthly' ? entryCount < 5 : entryCount < 30

        // Transform entries for the prompt
        const formattedEntries = (entries || []).map((entry: any) => ({
            date: entry.entry_date,
            content: entry.content,
            emotional_summary: entry.ai_reflections?.[0]?.emotional_summary,
            mental_health: entry.mental_metrics?.[0]?.mental_health,
            stress: entry.mental_metrics?.[0]?.stress,
            happiness: entry.mental_metrics?.[0]?.happiness,
            accountability: entry.mental_metrics?.[0]?.accountability,
            burnout_risk: entry.mental_metrics?.[0]?.burnout_risk,
        }))

        // Handle empty entries
        if (entryCount === 0) {
            return NextResponse.json({
                wrap: null,
                is_new: false,
                message: 'No journal entries found for this period. Start journaling to generate your wrap!'
            })
        }

        // Generate wrap using AI
        const input: WrapGenerationInput = {
            entries: formattedEntries,
            period_start: periodStart,
            period_end: periodEnd,
            period_label: periodLabel,
            wrap_type: type,
        }

        const prompt = type === 'monthly'
            ? getMonthlyWrapPrompt(input)
            : getYearlyWrapPrompt(input)

        const result = await model.generateContent(prompt)
        const responseText = result.response.text()

        // Parse the JSON response
        let wrapContent: MonthlyWrapContent | YearlyWrapContent
        try {
            // Extract JSON from response (handle markdown code blocks)
            const jsonMatch = responseText.match(/```json\n?([\s\S]*?)\n?```/) ||
                responseText.match(/```\n?([\s\S]*?)\n?```/)
            const jsonStr = jsonMatch ? jsonMatch[1] : responseText
            wrapContent = JSON.parse(jsonStr.trim())
        } catch (parseError) {
            console.error('Failed to parse AI response:', responseText)
            throw new Error('Failed to parse wrap content from AI')
        }

        // Save wrap to database
        const { data: newWrap, error: saveError } = await supabase
            .from('mental_health_wraps')
            .insert({
                user_id: user.id,
                wrap_type: type,
                period_start: periodStart,
                period_end: periodEnd,
                period_label: periodLabel,
                content: wrapContent,
                is_sparse_data: isSparseData,
                entry_count: entryCount,
            })
            .select()
            .single()

        if (saveError) throw saveError

        // Create notification for the new wrap
        await supabase
            .from('user_notifications')
            .insert({
                user_id: user.id,
                type: 'wrap_ready',
                title: `Your ${periodLabel} Wrap is Ready! 🧠`,
                message: `Your ${type === 'monthly' ? 'monthly' : 'yearly'} mental health wrap has been generated. Discover your patterns and insights.`,
                link: `/dashboard/insights/wrap/${newWrap.id}`,
            })

        return NextResponse.json({
            wrap: newWrap,
            is_new: true
        })

    } catch (error: any) {
        console.error('Error generating wrap:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
