/**
 * Date Parser Utility
 * Extracts dates from natural language queries like:
 * - "What happened on January 14th?"
 * - "What did I write on the 17th?"
 * - "Show me my entry from 2026-01-14"
 * - "yesterday", "last Monday", etc.
 */

// Month name mappings
const MONTHS: Record<string, number> = {
    january: 0, jan: 0,
    february: 1, feb: 1,
    march: 2, mar: 2,
    april: 3, apr: 3,
    may: 4,
    june: 5, jun: 5,
    july: 6, jul: 6,
    august: 7, aug: 7,
    september: 8, sep: 8, sept: 8,
    october: 9, oct: 9,
    november: 10, nov: 10,
    december: 11, dec: 11,
};

// Day of week mappings
const DAYS_OF_WEEK: Record<string, number> = {
    sunday: 0, sun: 0,
    monday: 1, mon: 1,
    tuesday: 2, tue: 2, tues: 2,
    wednesday: 3, wed: 3,
    thursday: 4, thu: 4, thur: 4, thurs: 4,
    friday: 5, fri: 5,
    saturday: 6, sat: 6,
};

/**
 * Parse dates from a query string.
 * Returns an array of dates in YYYY-MM-DD format.
 */
export function parseDatesFromQuery(query: string): string[] {
    const dates: string[] = [];
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    const lowerQuery = query.toLowerCase();

    // Pattern 1: ISO format (2026-01-14)
    const isoPattern = /\b(\d{4})-(\d{2})-(\d{2})\b/g;
    let match;
    while ((match = isoPattern.exec(query)) !== null) {
        const [, year, month, day] = match;
        dates.push(`${year}-${month}-${day}`);
    }

    // Pattern 2: "January 14th", "Jan 14", "14th January", etc.
    const monthDayPattern = /\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\s+(\d{1,2})(?:st|nd|rd|th)?\b|\b(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\b/gi;
    while ((match = monthDayPattern.exec(lowerQuery)) !== null) {
        let monthName: string;
        let day: number;

        if (match[1] && match[2]) {
            // "January 14th" format
            monthName = match[1].toLowerCase();
            day = parseInt(match[2], 10);
        } else if (match[3] && match[4]) {
            // "14th January" format
            monthName = match[4].toLowerCase();
            day = parseInt(match[3], 10);
        } else {
            continue;
        }

        const month = MONTHS[monthName];
        if (month !== undefined && day >= 1 && day <= 31) {
            // Use current year, but if the date is in the future, use previous year
            let year = currentYear;
            const testDate = new Date(year, month, day);
            if (testDate > now) {
                year = currentYear - 1;
            }
            dates.push(formatDate(year, month + 1, day));
        }
    }

    // Pattern 3: "the 14th", "on the 17th" (assumes current month)
    const dayOnlyPattern = /\b(?:the\s+)?(\d{1,2})(?:st|nd|rd|th)\b/gi;
    while ((match = dayOnlyPattern.exec(lowerQuery)) !== null) {
        const day = parseInt(match[1], 10);
        if (day >= 1 && day <= 31) {
            // Avoid duplicates from previous patterns
            const potentialDate = formatDate(currentYear, currentMonth + 1, day);
            if (!dates.includes(potentialDate)) {
                // Check if this date is in the future
                const testDate = new Date(currentYear, currentMonth, day);
                if (testDate > now) {
                    // Use previous month
                    const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
                    const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
                    dates.push(formatDate(prevYear, prevMonth + 1, day));
                } else {
                    dates.push(potentialDate);
                }
            }
        }
    }

    // Pattern 4: Relative dates
    if (/\byesterday\b/i.test(query)) {
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        dates.push(formatDateFromDate(yesterday));
    }

    if (/\btoday\b/i.test(query)) {
        dates.push(formatDateFromDate(now));
    }

    if (/\blast\s+week\b/i.test(query)) {
        // Get range of dates for last week
        const lastWeekStart = new Date(now);
        lastWeekStart.setDate(lastWeekStart.getDate() - 7);
        for (let i = 0; i < 7; i++) {
            const d = new Date(lastWeekStart);
            d.setDate(d.getDate() + i);
            dates.push(formatDateFromDate(d));
        }
    }

    // Pattern 5: "last Monday", "last Friday", etc.
    const lastDayPattern = /\blast\s+(sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tue|tues|wed|thu|thur|thurs|fri|sat)\b/i;
    const lastDayMatch = lowerQuery.match(lastDayPattern);
    if (lastDayMatch) {
        const targetDay = DAYS_OF_WEEK[lastDayMatch[1].toLowerCase()];
        const currentDay = now.getDay();
        let daysAgo = currentDay - targetDay;
        if (daysAgo <= 0) daysAgo += 7;
        const targetDate = new Date(now);
        targetDate.setDate(targetDate.getDate() - daysAgo);
        dates.push(formatDateFromDate(targetDate));
    }

    // Remove duplicates
    return [...new Set(dates)];
}

/**
 * Format date components to YYYY-MM-DD string
 */
function formatDate(year: number, month: number, day: number): string {
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * Format Date object to YYYY-MM-DD string
 */
function formatDateFromDate(date: Date): string {
    return formatDate(
        date.getFullYear(),
        date.getMonth() + 1,
        date.getDate()
    );
}
