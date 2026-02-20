import { createClient } from '@/lib/supabase/server'

export interface DailyMetric {
    entry_date: string
    mental_health_avg: number
    stress_avg: number
    happiness_avg: number
    accountability_avg: number
    burnout_risk_avg: number
}

export interface StreakData {
    current: number
    longest: number
    total_days: number
}

export interface AggregateMetrics {
    mental_health_avg: number | null
    stress_avg: number | null
    happiness_avg: number | null
    accountability_avg: number | null
    burnout_risk_avg: number | null
    entry_count: number
}

export interface UserMetricsData {
    aggregate: AggregateMetrics
    trends: DailyMetric[]
    streak: StreakData
}

export async function getUserMetrics(userId: string, days: number = 30): Promise<UserMetricsData> {
    const supabase = await createClient()

    // 1. Fetch aggregate metrics
    const { data: aggregateData, error: aggError } = await supabase
        .from('user_aggregate_metrics')
        .select('*')
        .eq('user_id', userId)
        .single()

    if (aggError && aggError.code !== 'PGRST116') {
        throw aggError
    }

    // 2. Fetch trend data for the specified period
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)
    const endDate = new Date()

    const { data: metricsData, error: metricsError } = await supabase
        .from('mental_metrics')
        .select(`
            *,
            journal_entries!inner(entry_date)
        `)
        .eq('user_id', userId)
        .gte('journal_entries.entry_date', startDate.toISOString().split('T')[0])
        .lte('journal_entries.entry_date', endDate.toISOString().split('T')[0])

    if (metricsError) throw metricsError

    // Group by date and calculate daily averages
    const dailyMetrics: Record<string, DailyMetric> = {}

    metricsData?.forEach((metric: any) => {
        const date = metric.journal_entries.entry_date

        // For simplicity, if multiple entries per day, use the latest
        dailyMetrics[date] = {
            entry_date: date,
            mental_health_avg: metric.mental_health,
            stress_avg: metric.stress,
            happiness_avg: metric.happiness,
            accountability_avg: metric.accountability,
            burnout_risk_avg: metric.burnout_risk,
        }
    })

    const trendData = Object.values(dailyMetrics).sort((a, b) =>
        new Date(a.entry_date).getTime() - new Date(b.entry_date).getTime()
    )

    // 3. Calculate journaling streak (last 90 days)
    const { data: allEntries, error: entriesError } = await supabase
        .from('journal_entries')
        .select('entry_date')
        .eq('user_id', userId)
        .gte('entry_date', new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0])
        .order('entry_date', { ascending: false })

    if (entriesError) throw entriesError

    const entryDates = new Set(allEntries?.map(e => e.entry_date) || [])

    // Calculate current streak
    let currentStreak = 0
    const today = new Date()
    const sortedDates = Array.from(entryDates).sort().reverse()

    if (sortedDates.length > 0) {
        const mostRecentEntry = sortedDates[0]
        const [myear, mmonth, mday] = mostRecentEntry.split('-').map(Number)
        const mostRecentDate = new Date(myear, mmonth - 1, mday)
        const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate())

        const diffDays = Math.round((todayDate.getTime() - mostRecentDate.getTime()) / (1000 * 60 * 60 * 24))

        if (diffDays <= 1) {
            let checkDate = new Date(myear, mmonth - 1, mday)
            while (true) {
                const checkDateStr = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, '0')}-${String(checkDate.getDate()).padStart(2, '0')}`
                if (entryDates.has(checkDateStr)) {
                    currentStreak++
                    checkDate.setDate(checkDate.getDate() - 1)
                } else {
                    break
                }
            }
        }
    }

    // Calculate longest streak
    let longestStreak = 0
    let tempStreak = 0
    const dates = Array.from(entryDates).sort().reverse()

    for (let i = 0; i < dates.length; i++) {
        if (i === 0) {
            tempStreak = 1
        } else {
            const prevDate = new Date(dates[i - 1])
            const currDate = new Date(dates[i])
            const diffDays = Math.floor((prevDate.getTime() - currDate.getTime()) / (1000 * 60 * 60 * 24))

            if (diffDays === 1) {
                tempStreak++
            } else {
                longestStreak = Math.max(longestStreak, tempStreak)
                tempStreak = 1
            }
        }
    }
    longestStreak = Math.max(longestStreak, tempStreak)

    return {
        aggregate: aggregateData || {
            mental_health_avg: null,
            stress_avg: null,
            happiness_avg: null,
            accountability_avg: null,
            burnout_risk_avg: null,
            entry_count: 0,
        },
        trends: trendData,
        streak: {
            current: currentStreak,
            longest: longestStreak,
            total_days: entryDates.size,
        },
    }
}
