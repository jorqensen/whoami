import christmas from './christmas';
import newYear from './new-year';
import type { Season } from './define';

export type { Season } from './define';

/**
 * Registered seasons. The first one active on the visitor's date wins, so
 * list shorter seasons before longer ones they overlap (New Year replaces
 * Christmas snow on Dec 31 – Jan 1).
 */
export const seasons: Season[] = [
    newYear,
    christmas,
];
