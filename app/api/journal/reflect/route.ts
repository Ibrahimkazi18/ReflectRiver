import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { model } from '@/lib/ai/gemini-client'
import { getJournalReflectionPrompt } from '@/lib/ai/prompts'
import { parseReflectionResponse } from '@/lib/ai/reflection-parser'
import { checkAiReflectionUsage } from '@/lib/subscription'

// POST: Generate AI reflection for a journal entry
export async function POST(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check subscription and daily AI reflection limit
    const usageCheck = await checkAiReflectionUsage(supabase, user.id)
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

    try {
        const body = await request.json()
        const { entry_id } = body

        if (!entry_id) {
            return NextResponse.json({ error: 'entry_id is required' }, { status: 400 })
        }

        // Fetch the entry
        const { data: entry, error: entryError } = await supabase
            .from('journal_entries')
            .select('*')
            .eq('id', entry_id)
            .eq('user_id', user.id)
            .single()

        if (entryError || !entry) {
            return NextResponse.json({ error: 'Entry not found' }, { status: 404 })
        }

        // Fetch recent entries for context (last 5)
        const { data: recentEntries } = await supabase
            .from('journal_entries')
            .select('entry_date, content, ai_reflections(emotional_summary)')
            .eq('user_id', user.id)
            .neq('id', entry_id)
            .lt('entry_date', entry.entry_date)
            .order('entry_date', { ascending: false })
            .limit(5)

        // Generate AI reflection
        const prompt = getJournalReflectionPrompt({
            currentEntry: entry.content,
            entryDate: entry.entry_date,
            recentEntries: recentEntries?.map(e => ({
                date: e.entry_date,
                content: e.content,
                summary: e.ai_reflections?.[0]?.emotional_summary
            })) || []
        })

        const result = await model.generateContent(prompt)
        const response = result.response.text()

        // Parse the AI response
        const parsed = parseReflectionResponse(response)

        // Save AI reflection (only emotional_summary - other columns were removed)
        const { error: reflectionError } = await supabase
            .from('ai_reflections')
            .upsert({
                entry_id: entry.id,
                emotional_summary: parsed.emotional_summary,
                updated_at: new Date().toISOString(),
            }, {
                onConflict: 'entry_id'
            })

        if (reflectionError) throw reflectionError

        // Save mental metrics
        const { error: metricsError } = await supabase
            .from('mental_metrics')
            .upsert({
                user_id: user.id,
                entry_id: entry.id,
                date: entry.entry_date,
                mental_health: parsed.mental_metrics.mental_health,
                stress: parsed.mental_metrics.stress,
                happiness: parsed.mental_metrics.happiness,
                accountability: parsed.mental_metrics.accountability,
                burnout_risk: parsed.mental_metrics.burnout_risk,
                updated_at: new Date().toISOString(),
            }, {
                onConflict: 'entry_id'
            })

        if (metricsError) throw metricsError

        // Increment AI reflections usage count
        const periodStart = new Date()
        periodStart.setDate(1)
        const periodStartStr = periodStart.toISOString().split('T')[0]

        // Ensure usage record exists
        await supabase.from('usage_tracking').upsert({
            user_id: user.id,
            period_start: periodStartStr,
            ai_reflections_count: 0,
            quick_reflect_count: 0,
            deep_reflect_count: 0,
            vent_count: 0,
        }, {
            onConflict: 'user_id,period_start',
            ignoreDuplicates: true
        })

        // Get current count and increment
        const { data: usageData } = await supabase
            .from('usage_tracking')
            .select('ai_reflections_count')
            .eq('user_id', user.id)
            .eq('period_start', periodStartStr)
            .single()

        const newCount = (usageData?.ai_reflections_count || 0) + 1

        await supabase
            .from('usage_tracking')
            .update({
                ai_reflections_count: newCount,
                updated_at: new Date().toISOString()
            })
            .eq('user_id', user.id)
            .eq('period_start', periodStartStr)

        // Aggregate metrics are automatically recalculated by trigger

        return NextResponse.json({
            reflection: parsed,
            remaining: usageCheck.remaining ? (usageCheck.remaining as number) - 1 : 0
        })
    } catch (error: any) {
        console.error('Error generating reflection:', error)
        return NextResponse.json(
            { error: error.message || 'Failed to generate reflection' },
            { status: 500 }
        )
    }
}
