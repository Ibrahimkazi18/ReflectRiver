/**
 * Wrap storage utilities and type definitions
 * Handles storage and retrieval of mental health wraps
 */

// Wrap section types
export interface MentalStateSummary {
    dominant_emotions: string[]
    description: string
}

export interface EmotionalStability {
    stability_type: 'stable' | 'volatile' | 'mixed'
    description: string
    significant_shifts?: string[]
}

export interface EnergyPattern {
    description: string
    peak_times?: string[]
    correlations?: string[]
}

export interface RecurringLoop {
    pattern_name: string
    description: string
}

export interface InnerConflict {
    tension: string
    description: string
}

export interface QuietWin {
    achievement_type: 'showing_up' | 'emotional_honesty' | 'self_awareness' | 'resilience'
    description: string
}

export interface CoreInsight {
    insight: string
    grounding_evidence?: string
}

// Monthly wrap content structure
export interface MonthlyWrapContent {
    mental_state_summary: MentalStateSummary
    emotional_stability: EmotionalStability
    energy_patterns: EnergyPattern
    recurring_loops: RecurringLoop[]  // Max 3
    inner_conflicts: InnerConflict[]
    quiet_wins: QuietWin[]
    core_insight: CoreInsight
    closing_prompt?: string
    user_reflection?: string
}

// Yearly wrap has additional sections
export interface YearlyWrapContent extends MonthlyWrapContent {
    mental_seasons: {
        season: string
        description: string
    }[]
    beliefs_formed: string[]
    beliefs_released: string[]
    identity_shift_summary: string
    pattern_to_break: string
    letter_from_mindfold: string
}

// Database record structure
export interface WrapRecord {
    id: string
    user_id: string
    wrap_type: 'monthly' | 'yearly'
    period_start: string  // YYYY-MM-DD
    period_end: string    // YYYY-MM-DD
    period_label: string  // e.g., "August 2026" or "2026"
    content: MonthlyWrapContent | YearlyWrapContent
    is_sparse_data: boolean
    entry_count: number
    created_at: string
    updated_at: string
}

// Input for wrap generation
export interface WrapGenerationInput {
    entries: Array<{
        date: string
        content: string
        emotional_summary?: string
        mental_health?: number
        stress?: number
        happiness?: number
        accountability?: number
        burnout_risk?: number
    }>
    period_start: string
    period_end: string
    period_label: string
    wrap_type: 'monthly' | 'yearly'
}

// Response from wrap API
export interface WrapResponse {
    wrap: WrapRecord | null
    is_new: boolean
}

export interface WrapListResponse {
    wraps: Array<{
        id: string
        wrap_type: 'monthly' | 'yearly'
        period_label: string
        period_start: string
        period_end: string
        entry_count: number
        created_at: string
    }>
}
