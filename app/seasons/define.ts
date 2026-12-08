import type { Component } from 'vue';

export interface Season {
    /** Stable id, used for the visitor's saved preference and the `?season=<id>` preview. */
    id: string;
    /** Name of the effect, shown as its toggle in site settings. */
    label: string;
    /** Literal icon name for the toggle (must be literal so it gets bundled). */
    icon: string;
    /** Whether the season is active on the given (visitor-local) date. */
    isActive: (date: Date) => boolean;
    /** Rendered once, site-wide, while the season is active and enabled. Load it async to keep it out of the main bundle. */
    component: Component;
}

export const defineSeason = (season: Season): Season => season;

/**
 * Active between two `MM-DD` dates, inclusive. Ranges that cross New Year
 * (e.g. `between('12-01', '01-06')`) are supported.
 */
export function between(start: string, end: string): Season['isActive'] {
    const toKey = (value: string) => Number(value.replace('-', ''));
    const from = toKey(start);
    const to = toKey(end);

    return (date) => {
        const key = (date.getMonth() + 1) * 100 + date.getDate();

        return from <= to
            ? key >= from && key <= to
            : key >= from || key <= to;
    };
}
