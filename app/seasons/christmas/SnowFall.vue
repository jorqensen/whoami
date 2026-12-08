<script setup lang="ts">
interface Flake {
    x: number;
    y: number;
    radius: number;
    speed: number;
    alpha: number;
    phase: number;
}

const canvas = useTemplateRef('canvas');
const colorMode = useColorMode();

// One flake per this many square pixels of viewport, capped.
const AREA_PER_FLAKE = 18000;
const MAX_FLAKES = 140;

let flakes: Flake[] = [];
let color = '';
let frame = 0;
let last = 0;
let width = 0;
let height = 0;

const spawn = (y = Math.random() * height): Flake => {
    const radius = 0.8 + Math.random() * 2.2;

    return {
        x: Math.random() * width,
        y,
        radius,
        // Bigger flakes are "closer", so they fall faster (px per second).
        speed: 15 + radius * 12 + Math.random() * 10,
        alpha: 0.35 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
    };
};

function resize(el: HTMLCanvasElement) {
    const dpr = window.devicePixelRatio || 1;

    width = window.innerWidth;
    height = window.innerHeight;
    el.width = width * dpr;
    el.height = height * dpr;
    el.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(MAX_FLAKES, Math.round((width * height) / AREA_PER_FLAKE));

    flakes = flakes.slice(0, count);
    while (flakes.length < count) {
        flakes.push(spawn());
    }
}

// Flake color comes from the canvas' CSS `color`, so it follows the light/dark theme.
function readColor(el: HTMLCanvasElement) {
    color = getComputedStyle(el).color;
}

function draw(now: number) {
    const el = canvas.value;
    const ctx = el?.getContext('2d');

    if (!ctx) {
        return;
    }

    // Clamp so a backgrounded tab doesn't make every flake jump on return.
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = color;

    for (const flake of flakes) {
        flake.y += flake.speed * dt;
        flake.phase += dt;
        flake.x += Math.sin(flake.phase) * flake.radius * 6 * dt;

        if (flake.y - flake.radius > height) {
            Object.assign(flake, spawn(-flake.radius));
        }

        ctx.globalAlpha = flake.alpha;
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fill();
    }

    frame = requestAnimationFrame(draw);
}

const onResize = () => canvas.value && resize(canvas.value);

onMounted(() => {
    const el = canvas.value;

    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    resize(el);
    readColor(el);
    window.addEventListener('resize', onResize);

    last = performance.now();
    frame = requestAnimationFrame(draw);
});

// The `dark` class is applied after the mode changes, so read on the next tick.
watch(() => colorMode.value, () => nextTick(() => canvas.value && readColor(canvas.value)));

onBeforeUnmount(() => {
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', onResize);
});
</script>

<template>
    <canvas
        ref="canvas"
        aria-hidden="true"
        class="pointer-events-none fixed inset-0 z-40 size-full text-slate-400/70 dark:text-white/80"
    />
</template>
