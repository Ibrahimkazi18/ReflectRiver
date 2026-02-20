import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { getUserMetrics } from '@/lib/metrics'

// GET: Fetch user aggregate metrics and trend data
export async function GET(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const days = parseInt(searchParams.get('days') || '30')

    try {
        const metricsData = await getUserMetrics(user.id, days)

        return NextResponse.json(metricsData)
    } catch (error: any) {
        console.error('Error fetching metrics:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
