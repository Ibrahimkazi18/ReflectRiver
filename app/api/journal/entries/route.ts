import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { hasActiveSubscription } from '@/lib/subscription'

// GET: Fetch entries (by date or list for calendar)
export async function GET(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const date = searchParams.get('date')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    try {
        if (date) {
            // Fetch single entry by date
            const { data: entry, error } = await supabase
                .from('journal_entries')
                .select('*')
                .eq('user_id', user.id)
                .eq('entry_date', date)
                .single()

            if (error && error.code !== 'PGRST116') {
                throw error
            }

            if (!entry) {
                return NextResponse.json({ entry: null })
            }

            // Fetch reflection separately (only emotional_summary - other columns were removed)
            const { data: reflections } = await supabase
                .from('ai_reflections')
                .select('emotional_summary')
                .eq('entry_id', entry.id)

            // Fetch metrics separately
            const { data: metrics } = await supabase
                .from('mental_metrics')
                .select('mental_health, stress, happiness, accountability, burnout_risk')
                .eq('entry_id', entry.id)

            // Fetch highlighted text for displaying in UI
            const { data: highlights } = await supabase
                .from('highlighted_text')
                .select('start_index, end_index, insight_type, description')
                .eq('entry_id', entry.id)
                .order('start_index', { ascending: true })

            // Combine into single response
            const fullEntry = {
                ...entry,
                ai_reflections: reflections || [],
                mental_metrics: metrics || [],
                highlighted_text: highlights || [],
            }

            console.log('Full entry response:', JSON.stringify(fullEntry, null, 2))

            return NextResponse.json({ entry: fullEntry })
        } else if (startDate && endDate) {
            // Fetch entries in date range for calendar
            const { data: entries, error } = await supabase
                .from('journal_entries')
                .select('id, entry_date, user_id')
                .eq('user_id', user.id)
                .gte('entry_date', startDate)
                .lte('entry_date', endDate)
                .order('entry_date', { ascending: false })

            if (error) throw error

            return NextResponse.json({ entries: entries || [] })
        } else {
            // Fetch all entries for user (limited to recent)
            const { data: entries, error } = await supabase
                .from('journal_entries')
                .select('id, entry_date, content, created_at')
                .eq('user_id', user.id)
                .order('entry_date', { ascending: false })
                .limit(90)

            if (error) throw error

            return NextResponse.json({ entries: entries || [] })
        }
    } catch (error: any) {
        console.error('Error fetching journal entries:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

// POST: Create or update journal entry
export async function POST(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // TEMPORARY: Disabled subscription check for testing
    // TODO: Re-enable after fixing webhook subscription creation
    // const isSubscribed = await hasActiveSubscription(supabase, user.id)
    // if (!isSubscribed) {
    //     return NextResponse.json(
    //         { 
    //             error: 'Subscription required',
    //             message: 'You need an active subscription to create journal entries. Please subscribe to a plan.'
    //         },
    //         { status: 403 }
    //     )
    // }


    try {
        const body = await request.json()
        const { entry_date, content } = body

        if (!entry_date || !content) {
            return NextResponse.json(
                { error: 'entry_date and content are required' },
                { status: 400 }
            )
        }

        // Upsert entry (insert or update)
        const { data: entry, error } = await supabase
            .from('journal_entries')
            .upsert({
                user_id: user.id,
                entry_date,
                content,
                updated_at: new Date().toISOString(),
            }, {
                onConflict: 'user_id,entry_date'
            })
            .select()
            .single()

        if (error) throw error

        // Generate embedding for the entry content (async, don't block response)
        generateEmbeddingForEntry(supabase, entry.id, content).catch(err => {
            console.error('Error generating embedding:', err)
        })

        return NextResponse.json({ entry }, { status: 200 })
    } catch (error: any) {
        console.error('Error saving journal entry:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

// Helper to generate and store embedding for an entry
async function generateEmbeddingForEntry(supabase: any, entryId: string, content: string) {
    try {
        const { generateEmbedding, formatEmbeddingForStorage } = await import('@/lib/embeddings')
        const embedding = await generateEmbedding(content)
        const embeddingStr = formatEmbeddingForStorage(embedding)

        await supabase
            .from('journal_entries')
            .update({ embedding: embeddingStr })
            .eq('id', entryId)

        console.log('Embedding generated for entry:', entryId)
    } catch (error) {
        console.error('Failed to generate embedding for entry:', entryId, error)
    }
}

// DELETE: Delete journal entry and related data
export async function DELETE(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const searchParams = request.nextUrl.searchParams
        const entryId = searchParams.get('id')

        if (!entryId) {
            return NextResponse.json({ error: 'Entry ID is required' }, { status: 400 })
        }

        // Delete entry (cascade will handle related data)
        const { error } = await supabase
            .from('journal_entries')
            .delete()
            .eq('id', entryId)
            .eq('user_id', user.id) // Ensure user owns this entry

        if (error) throw error

        // Recalculate aggregate metrics
        await supabase.rpc('recalculate_user_aggregate_metrics', {
            p_user_id: user.id
        })

        return NextResponse.json({ success: true })
    } catch (error: any) {
        console.error('Error deleting journal entry:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
