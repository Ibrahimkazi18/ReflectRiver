import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getUserMetrics } from '@/lib/metrics'
import { DashboardContent } from './dashboard-content'

export default async function DashboardPage() {
    const supabase = await createClient()

    const { data: { user }, error } = await supabase.auth.getUser()

    if (error || !user) {
        redirect('/login')
    }

    // Server-side data fetching
    // Parallelize with authentication check if preferred, but sequential is safer for RLS
    const metricsData = await getUserMetrics(user.id, 30)

    return (
        <DashboardContent initialData={metricsData} />
    )
}
