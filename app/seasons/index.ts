import christmas from './christmas';
import type { Season } from './define';

export type { Season } from './define';

/** Registered seasons. The first one active on the visitor's date wins. */
export const seasons: Season[] = [
    christmas,
];
