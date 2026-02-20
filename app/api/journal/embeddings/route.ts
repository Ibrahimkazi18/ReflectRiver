import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { generateEmbedding, formatEmbeddingForStorage } from '@/lib/embeddings'

// POST: Generate embeddings for all entries without embeddings
export async function POST(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        // Fetch entries that don't have embeddings yet
        const { data: entries, error } = await supabase
            .from('journal_entries')
            .select('id, content')
            .eq('user_id', user.id)
            .is('embedding', null)
            .order('created_at', { ascending: true })

        if (error) throw error

        if (!entries || entries.length === 0) {
            return NextResponse.json({
                message: 'All entries already have embeddings',
                processed: 0
            })
        }

        let processed = 0
        let failed = 0

        // Process entries one by one to avoid rate limits
        for (const entry of entries) {
            try {
                const embedding = await generateEmbedding(entry.content)
                const embeddingStr = formatEmbeddingForStorage(embedding)

                const { error: updateError } = await supabase
                    .from('journal_entries')
                    .update({ embedding: embeddingStr })
                    .eq('id', entry.id)

                if (updateError) {
                    console.error('Update error for entry', entry.id, updateError)
                    failed++
                } else {
                    processed++
                }

                // Small delay to avoid rate limiting
                await new Promise(resolve => setTimeout(resolve, 100))
            } catch (embeddingError) {
                console.error('Embedding error for entry', entry.id, embeddingError)
                failed++
            }
        }

        return NextResponse.json({
            message: `Embeddings generated successfully`,
            processed,
            failed,
            total: entries.length
        })
    } catch (error: any) {
        console.error('Error generating embeddings:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
