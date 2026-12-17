// Placeholder content for the gaming corner mock-up. Swap in real games, achievements and handles.

export const gaming = {
    intro: 'Where the completionist in me lives. The games that shaped me, the achievements I sweated for, and where to find me online.',
    favorite: {
        title: 'Phantom Blade Zero',
        studio: 'S-GAME',
        year: 2026,
        // Steam library hero (3840×1240); the subject sits right of centre.
        image: '/gaming/phantom-blade-zero-hero.jpg',
        imagePosition: '62% center',
        why: [
            'A short paragraph on why this is the one. What it felt like the first time, and why I keep coming back to it.',
            'A second, shorter thought: a memory, a moment, or the thing no other game has managed since.',
        ],
        facts: [
            { label: 'First played', value: '2026' },
            { label: 'Hours', value: '120+' },
            { label: 'Completion', value: '100%' },
        ],
    },
    shelf: [
        { title: 'Sifu', year: 2022, image: '/gaming/sifu-cover.jpg' },
        { title: 'Sekiro: Shadows Die Twice', year: 2019, image: '/gaming/sekiro-cover.jpg' },
        { title: 'The First Berserker: Khazan', year: 2025, image: '/gaming/the-first-berserker-khazan-cover.jpg' },
        { title: 'Red Dead Redemption 2', year: 2018, image: '/gaming/red-dead-redemption-2-cover.jpg' },
        { title: 'God of War Ragnarök', year: 2022, image: '/gaming/god-of-war-ragnarok-cover.jpg' },
    ],
    achievements: [
        {
            game: 'Ironbound',
            name: 'Untouchable',
            rarity: 0.4,
            story: 'Finish the game without taking damage. Took three weekends and most of my patience.',
        },
        { game: 'Hollow Lantern', name: 'Every Last Light', rarity: 2.1, story: 'Find all 300 hidden lanterns.' },
        { game: 'Starfall Drift', name: 'Grand Tour', rarity: 3.8, story: 'Win every race on the hardest difficulty.' },
        { game: 'Ashen Vale', name: 'Pacifist', rarity: 1.2, story: 'Reach the ending without a single kill.' },
        { game: 'Tidecaller', name: 'Perfect Pitch', rarity: 5.6, story: 'Full combo on every song.' },
    ],
    milestones: [
        { value: '2009', label: 'First 100%' },
        { value: '48', label: 'Perfect games', note: 'as of 2026' },
        { value: '0.4%', label: 'Rarest unlock' },
        { value: '1 in 3', label: 'Games finished' },
    ],
    handles: [
        { platform: 'Steam', handle: 'jorqensen', icon: 'i-simple-icons-steam', href: 'https://steamcommunity.com/id/jorqensen' },
        { platform: 'PlayStation', handle: 'placeholder', icon: 'i-simple-icons-playstation', href: undefined },
        { platform: 'Xbox', handle: 'placeholder', icon: 'i-simple-icons-xbox', href: undefined },
        { platform: 'Discord', handle: 'placeholder', icon: 'i-simple-icons-discord', href: undefined },
    ],
};
