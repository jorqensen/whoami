<script setup lang="ts">
interface Rocket {
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
    /** Burst size multiplier. */
    size: number;
}

interface Spark {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    decay: number;
    color: string;
}

const canvas = useTemplateRef('canvas');
const colorMode = useColorMode();

// Deep tones hold up on a white page, bright ones glow on a dark one.
const PALETTES = {
    light: ['#d97706', '#e11d48', '#0284c7', '#7c3aed'],
    dark: ['#fcd34d', '#fb7185', '#7dd3fc', '#c4b5fd', '#ffffff'],
};

const ROCKET_GRAVITY = 260;
const SPARK_GRAVITY = 70;
const SPARK_DRAG = 1.4;
const MAX_SPARKS = 900;
const SALVO_CHANCE = 0.25;

let rockets: Rocket[] = [];
let sparks: Spark[] = [];
let nextLaunch = 0.8;
// Countdowns (seconds) for the follow-up rockets of a salvo.
let salvo: number[] = [];
let frame = 0;
let last = 0;
let width = 0;
let height = 0;

const isDark = () => colorMode.value === 'dark';
const pick = (items: string[]) => items[Math.floor(Math.random() * items.length)]!;

/**
 * Seconds until the next rocket. Calm most of the day, building up over the
 * last 10 minutes before local midnight and peaking for 2 minutes after it.
 */
function launchDelay(now = new Date()) {
    const minutes = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
    const isNewYearsEve = now.getMonth() === 11 && now.getDate() === 31;
    const isNewYearsDay = now.getMonth() === 0 && now.getDate() === 1;

    if (isNewYearsDay && minutes < 2) {
        return 0.15 + Math.random() * 0.3;
    }

    let delay = 1.5 + Math.random() * 2.5;

    const toMidnight = 24 * 60 - minutes;

    if (isNewYearsEve && toMidnight <= 10) {
        delay *= Math.max(0.12, toMidnight / 10);
    }

    // Sparser on a light page, where bursts read as heavier.
    return isDark() ? delay : delay * 1.25;
}

function launch() {
    // Burst between 12% and 45% from the top of the viewport.
    const targetY = height * (0.12 + Math.random() * 0.33);
    const startY = height + 10;

    rockets.push({
        x: width * (0.1 + Math.random() * 0.8),
        y: startY,
        vx: (Math.random() - 0.5) * 40,
        vy: -Math.sqrt(2 * ROCKET_GRAVITY * (startY - targetY)),
        color: pick(isDark() ? PALETTES.dark : PALETTES.light),
        // Mostly regular bursts, with the occasional big one.
        size: Math.random() < 0.15 ? 1.4 + Math.random() * 0.2 : 0.8 + Math.random() * 0.3,
    });
}

function explode(rocket: Rocket) {
    const scale = Math.min(1, Math.max(0.5, Math.min(width, height) / 800));
    const count = Math.round((40 + Math.random() * 30) * rocket.size);
    const power = (90 + Math.random() * 70) * scale * rocket.size;

    for (let i = 0; i < count && sparks.length < MAX_SPARKS; i++) {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.1;
        const speed = power * (0.85 + Math.random() * 0.3);

        sparks.push({
            x: rocket.x,
            y: rocket.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            decay: 1 / (1.2 + Math.random() * 0.8),
            color: rocket.color,
        });
    }
}

function resize(el: HTMLCanvasElement) {
    const dpr = window.devicePixelRatio || 1;

    width = window.innerWidth;
    height = window.innerHeight;
    el.width = width * dpr;
    el.height = height * dpr;

    const ctx = el.getContext('2d');

    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (ctx) {
        ctx.lineCap = 'round';
    }
}

function draw(now: number) {
    const ctx = canvas.value?.getContext('2d');

    if (!ctx) {
        return;
    }

    // Clamp so a backgrounded tab doesn't fire a backlog of rockets on return.
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;

    nextLaunch -= dt;
    if (nextLaunch <= 0) {
        launch();
        nextLaunch = launchDelay();

        // Sometimes fire 1–2 more rockets right after, as a small salvo.
        if (Math.random() < SALVO_CHANCE) {
            const extra = 1 + Math.floor(Math.random() * 2);

            for (let i = 1; i <= extra; i++) {
                salvo.push(i * (0.15 + Math.random() * 0.3));
            }
        }
    }

    salvo = salvo.map(t => t - dt).filter((t) => {
        if (t <= 0) {
            launch();

            return false;
        }

        return true;
    });

    ctx.clearRect(0, 0, width, height);

    // Rockets: a short fading streak, exploding at the top of their arc.
    ctx.lineWidth = 1.5;
    rockets = rockets.filter((rocket) => {
        rocket.vy += ROCKET_GRAVITY * dt;
        rocket.x += rocket.vx * dt;
        rocket.y += rocket.vy * dt;

        if (rocket.vy >= 0) {
            explode(rocket);

            return false;
        }

        ctx.globalAlpha = 0.6;
        ctx.strokeStyle = rocket.color;
        ctx.beginPath();
        ctx.moveTo(rocket.x - rocket.vx * 0.05, rocket.y - rocket.vy * 0.05);
        ctx.lineTo(rocket.x, rocket.y);
        ctx.stroke();

        return true;
    });

    // Sparks: drawn as short lines along their velocity, so they leave a trail.
    ctx.lineWidth = 1.6;
    sparks = sparks.filter((spark) => {
        const drag = 1 - SPARK_DRAG * dt;

        spark.vx *= drag;
        spark.vy = spark.vy * drag + SPARK_GRAVITY * dt;
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;
        spark.life -= spark.decay * dt;

        if (spark.life <= 0) {
            return false;
        }

        // Flicker as they burn out.
        const flicker = spark.life < 0.35 ? 0.6 + Math.random() * 0.4 : 1;

        ctx.globalAlpha = spark.life ** 1.5 * flicker;
        ctx.strokeStyle = spark.color;
        ctx.beginPath();
        ctx.moveTo(spark.x - spark.vx * 0.04, spark.y - spark.vy * 0.04);
        ctx.lineTo(spark.x, spark.y);
        ctx.stroke();

        return true;
    });

    frame = requestAnimationFrame(draw);
}

const onResize = () => canvas.value && resize(canvas.value);

onMounted(() => {
    const el = canvas.value;

    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    resize(el);
    window.addEventListener('resize', onResize);

    last = performance.now();
    frame = requestAnimationFrame(draw);
});

onBeforeUnmount(() => {
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', onResize);
});
</script>

<template>
    <canvas
        ref="canvas"
        aria-hidden="true"
        class="pointer-events-none fixed inset-0 z-40 size-full"
    />
</template>
