import { seasons } from '~/seasons';

const storageKey = (id: string) => `season:${id}`;

const useSeasonState = () => ({
    activeId: useState<string | null>('season-active', () => null),
    enabled: useState('season-enabled', () => true),
});

/**
 * The current season and whether the visitor has its effect enabled.
 * Resolved on the client only (see `plugins/season.client.ts`), since the
 * site is prerendered and the date has to be the visitor's.
 */
export function useSeason() {
    const { activeId, enabled } = useSeasonState();

    const season = computed(() => seasons.find(s => s.id === activeId.value) ?? null);

    function toggle() {
        if (!season.value) {
            return;
        }

        enabled.value = !enabled.value;

        // Preference is per season, so turning off snow doesn't hide next season's effect.
        try {
            if (enabled.value) {
                localStorage.removeItem(storageKey(season.value.id));
            } else {
                localStorage.setItem(storageKey(season.value.id), 'off');
            }
        } catch {
            // Storage unavailable (private mode etc.): the choice lasts for this visit only.
        }
    }

    return { season, enabled: readonly(enabled), toggle };
}

/**
 * Picks the season active on `date` (or the one named by `override`, for
 * previewing) and restores the visitor's saved preference for it.
 */
export function resolveSeason(date: Date, override: string | null) {
    const { activeId, enabled } = useSeasonState();

    const season = override === null
        ? seasons.find(s => s.isActive(date))
        : seasons.find(s => s.id === override);

    activeId.value = season?.id ?? null;
    enabled.value = true;

    if (season) {
        try {
            enabled.value = localStorage.getItem(storageKey(season.id)) !== 'off';
        } catch {
            // Storage unavailable: default to enabled.
        }
    }
}
