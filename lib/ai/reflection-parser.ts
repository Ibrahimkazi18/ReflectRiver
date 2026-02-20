/**
 * Parses AI reflection responses into structured data for database persistence
 */

export interface ParsedReflection {
    emotional_summary: string
    key_insights: Array<{
        label: string
        detail: string
        span_start?: number
        span_end?: number
    }>
    reflective_questions: string[]
    themes: Array<{
        name: string
        weight: number
    }>
    mental_metrics: {
        mental_health: number
        stress: number
        happiness: number
        accountability: number
        burnout_risk: number
    }
    highlighted_spans: Array<{
        start_index: number
        end_index: number
        insight_type: string
        description: string
    }>
}

function validateMetricValue(value: any, fieldName: string): number {
    const num = Number(value)
    if (isNaN(num) || num < 0 || num > 100) {
        console.warn(`Invalid metric value for ${fieldName}: ${value}, defaulting to 50`)
        return 50
    }
    return Math.round(num)
}

export function parseReflectionResponse(aiResponse: string): ParsedReflection {
    try {
        // Remove markdown code blocks if present
        let cleanedResponse = aiResponse.trim()
        if (cleanedResponse.startsWith('```json')) {
            cleanedResponse = cleanedResponse.replace(/```json\n?/g, '').replace(/```\n?$/g, '')
        } else if (cleanedResponse.startsWith('```')) {
            cleanedResponse = cleanedResponse.replace(/```\n?/g, '').replace(/```\n?$/g, '')
        }

        const parsed = JSON.parse(cleanedResponse)

        // Validate and normalize the response
        return {
            emotional_summary: parsed.emotional_summary || '',
            key_insights: Array.isArray(parsed.key_insights)
                ? parsed.key_insights.map((insight: any) => ({
                    label: insight.label || '',
                    detail: insight.detail || '',
                    span_start: insight.span_start || undefined,
                    span_end: insight.span_end || undefined,
                }))
                : [],
            reflective_questions: Array.isArray(parsed.reflective_questions)
                ? parsed.reflective_questions.map(String)
                : [],
            themes: Array.isArray(parsed.themes)
                ? parsed.themes.map((theme: any) => ({
                    name: theme.name || '',
                    weight: Number(theme.weight) || 0.5,
                }))
                : [],
            mental_metrics: {
                mental_health: validateMetricValue(parsed.mental_health, 'mental_health'),
                stress: validateMetricValue(parsed.stress, 'stress'),
                happiness: validateMetricValue(parsed.happiness, 'happiness'),
                accountability: validateMetricValue(parsed.accountability, 'accountability'),
                burnout_risk: validateMetricValue(parsed.burnout_risk, 'burnout_risk'),
            },
            highlighted_spans: Array.isArray(parsed.highlighted_spans)
                ? parsed.highlighted_spans
                    .filter((span: any) =>
                        typeof span.start_index === 'number' &&
                        typeof span.end_index === 'number' &&
                        span.end_index > span.start_index
                    )
                    .map((span: any) => ({
                        start_index: span.start_index,
                        end_index: span.end_index,
                        insight_type: span.insight_type || 'insight',
                        description: span.description || '',
                    }))
                : [],
        }
    } catch (error) {
        console.error('Failed to parse AI reflection response:', error)
        console.error('Raw response:', aiResponse)

        // Return default values if parsing fails
        return {
            emotional_summary: 'Unable to generate reflection. Please try again.',
            key_insights: [],
            reflective_questions: [],
            themes: [],
            mental_metrics: {
                mental_health: 50,
                stress: 50,
                happiness: 50,
                accountability: 50,
                burnout_risk: 50,
            },
            highlighted_spans: [],
        }
    }
}
