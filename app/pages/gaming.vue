<script setup lang="ts">
import { profile } from '~/data/content';
import { gaming } from '~/data/gaming';

const [rarest, ...achievements] = gaming.achievements;

const title = `Gaming — ${profile.name}`;

useSeoMeta({
    title,
    description: gaming.intro,
    ogTitle: title,
    ogDescription: gaming.intro,
    // Mock-up with placeholder content: keep it out of search until it's real.
    robots: 'noindex'
});

const pad = (n: number) => String(n).padStart(2, '0');

// Shelf carousel: covers shrink slightly the further they sit from the centre.
const MIN_SCALE = 0.9;
const shelf = useTemplateRef('shelf');
const slideScales = ref<number[]>([]);

const updateScales = () => {
    const api = shelf.value?.emblaApi;
    if (!api) return;
    const viewport = api.rootNode().getBoundingClientRect();
    const half = viewport.width / 2;
    const centre = viewport.left + half;
    slideScales.value = api.slideNodes().map((node) => {
        const slide = node.getBoundingClientRect();
        const distance = Math.min(Math.abs(slide.left + slide.width / 2 - centre) / half, 1);
        return 1 - distance * (1 - MIN_SCALE);
    });
};

watch(() => shelf.value?.emblaApi, (api) => {
    if (!api) return;
    api.on('scroll', updateScales).on('reInit', updateScales).on('resize', updateScales);
    updateScales();
});
</script>

<template>
    <div>
        <UPageHero
            :ui="{
                container: 'max-w-5xl pt-28 sm:pt-40 pb-16 sm:pb-24',
                wrapper: 'text-left',
                headline: 'mb-4',
                title: 'font-medium tracking-tight',
                description: 'max-w-xl mx-0'
            }"
            :description="gaming.intro"
        >
            <template #headline>
                <span class="inline-flex items-center gap-2 font-mono text-xs text-muted">
                    <span class="size-1.5 rounded-full bg-primary" />
                    Player one · Gaming corner
                </span>
            </template>

            <template #title>
                Press <span class="font-logo text-primary italic">start.</span>
            </template>
        </UPageHero>

        <USeparator />

        <UPageSection
            headline="Favorites"
            title="The ones that stuck"
        >
            <div class="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
                <div class="relative lg:col-span-7">
                    <span
                        aria-hidden="true"
                        class="pointer-events-none absolute -top-14 -left-4 z-10 font-logo text-[8rem] leading-none text-primary/25 italic select-none sm:-top-20 sm:text-[11rem]"
                    >01</span>
                    <div class="aspect-[4/3] overflow-hidden rounded-2xl ring ring-default">
                        <NuxtImg
                            :src="gaming.favorite.image"
                            :alt="`${gaming.favorite.title} key art`"
                            width="3840"
                            height="1240"
                            sizes="240vw lg:1300px"
                            class="size-full object-cover"
                            :style="{ objectPosition: gaming.favorite.imagePosition }"
                        />
                    </div>
                </div>

                <div class="lg:col-span-5">
                    <p class="font-mono text-xs tracking-[0.2em] text-muted uppercase">
                        {{ gaming.favorite.studio }} · {{ gaming.favorite.year }}
                    </p>
                    <h3 class="mt-2 text-3xl text-highlighted sm:text-4xl">
                        {{ gaming.favorite.title }}
                    </h3>
                    <p
                        v-for="(p, i) in gaming.favorite.why"
                        :key="i"
                        class="mt-4 leading-relaxed text-toned"
                    >
                        {{ p }}
                    </p>
                    <dl class="mt-8 grid grid-cols-3 gap-4 border-t border-default pt-6">
                        <div
                            v-for="fact in gaming.favorite.facts"
                            :key="fact.label"
                        >
                            <dt class="font-mono text-xs tracking-wide text-muted uppercase">
                                {{ fact.label }}
                            </dt>
                            <dd class="mt-1 text-xl font-medium text-highlighted">
                                {{ fact.value }}
                            </dd>
                        </div>
                    </dl>
                </div>
            </div>
            <div class="mt-20">
                <h3 class="mb-4 flex h-8 items-center font-mono text-xs tracking-[0.2em] text-muted uppercase">
                    The rest of the shelf
                </h3>
                <UCarousel
                    ref="shelf"
                    v-slot="{ item, index }"
                    :items="gaming.shelf"
                    align="center"
                    loop
                    arrows
                    :ui="{
                        viewport: '[mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]',
                        controls: 'absolute -top-12 end-0',
                        arrows: 'flex gap-2',
                        prev: 'static translate-y-0',
                        next: 'static translate-y-0',
                        container: '-ms-6',
                        item: 'basis-2/3 ps-6 sm:basis-1/2 lg:basis-1/3'
                    }"
                >
                    <div
                        class="group origin-center"
                        :style="{ transform: `scale(${slideScales[index] ?? 1})` }"
                    >
                        <div class="relative aspect-[2/3] overflow-hidden rounded-xl ring ring-default transition duration-300 group-hover:ring-primary/50">
                            <NuxtImg
                                :src="item.image"
                                :alt="`${item.title} cover art`"
                                width="600"
                                height="900"
                                sizes="66vw sm:50vw lg:320px"
                                class="size-full object-cover"
                            />
                            <span class="absolute top-3 left-3 rounded-md bg-black/60 px-1.5 py-0.5 font-mono text-xs text-white/90">{{ pad(index + 2) }}</span>
                        </div>
                        <div class="mt-4 flex items-baseline justify-between gap-3">
                            <h4 class="font-medium text-highlighted">
                                {{ item.title }}
                            </h4>
                            <span class="font-mono text-xs text-muted">{{ item.year }}</span>
                        </div>
                    </div>
                </UCarousel>
            </div>
        </UPageSection>

        <USeparator />

        <UPageSection
            headline="Bragging rights"
            title="Trophy case"
        >
            <div class="grid gap-4 lg:grid-cols-3">
                <UPageCard
                    v-if="rarest"
                    variant="subtle"
                    spotlight
                    spotlight-color="primary"
                    class="lg:col-span-2 lg:row-span-2"
                    :ui="{ container: 'h-full justify-between gap-10 p-6 sm:p-8' }"
                >
                    <div class="flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-muted uppercase">
                        <UIcon
                            name="i-ph-crown-duotone"
                            class="size-4 text-primary"
                        />
                        Rarest unlock
                    </div>
                    <div>
                        <p class="font-logo text-7xl leading-none text-primary sm:text-8xl">
                            {{ rarest.rarity }}%
                        </p>
                        <p class="mt-2 font-mono text-xs text-muted">
                            of players have this
                        </p>
                    </div>
                    <div>
                        <h3 class="font-sans text-xl font-medium text-highlighted">
                            {{ rarest.name }}
                            <span class="text-muted">· {{ rarest.game }}</span>
                        </h3>
                        <p class="mt-2 max-w-md leading-relaxed text-toned">
                            {{ rarest.story }}
                        </p>
                    </div>
                </UPageCard>

                <UPageCard
                    v-for="a in achievements"
                    :key="a.name"
                    :title="a.name"
                    :description="a.story"
                    icon="i-ph-trophy-duotone"
                    variant="subtle"
                    spotlight
                    spotlight-color="primary"
                    :ui="{ leadingIcon: 'size-5 text-primary', title: 'text-base font-medium' }"
                >
                    <template #footer>
                        <div class="flex items-center justify-between gap-3 font-mono text-xs text-muted">
                            <span>{{ a.game }}</span>
                            <span>{{ a.rarity }}%</span>
                        </div>
                        <UProgress
                            :model-value="a.rarity"
                            :max="100"
                            size="2xs"
                            class="mt-2"
                        />
                    </template>
                </UPageCard>
            </div>

            <dl class="mt-12 grid grid-cols-2 border-y border-default lg:grid-cols-4">
                <div
                    v-for="m in gaming.milestones"
                    :key="m.label"
                    class="border-default px-4 py-6 not-first:border-l max-lg:nth-3:border-l-0 max-lg:nth-[n+3]:border-t"
                >
                    <dd class="font-logo text-4xl text-highlighted">
                        {{ m.value }}
                    </dd>
                    <dt class="mt-2 font-mono text-xs tracking-wide text-muted uppercase">
                        {{ m.label }}
                        <span
                            v-if="m.note"
                            class="normal-case"
                        >· {{ m.note }}</span>
                    </dt>
                </div>
            </dl>
        </UPageSection>

        <USeparator />

        <UPageSection
            headline="Player cards"
            title="Add me"
        >
            <UPageGrid class="lg:grid-cols-4">
                <UPageCard
                    v-for="h in gaming.handles"
                    :key="h.platform"
                    :title="h.platform"
                    :icon="h.icon"
                    :to="h.href"
                    :target="h.href ? '_blank' : undefined"
                    variant="subtle"
                    spotlight
                    spotlight-color="primary"
                    :ui="{ leadingIcon: 'size-6 text-primary', title: 'text-base font-medium' }"
                >
                    <template #description>
                        <span class="font-mono text-sm">{{ h.handle }}</span>
                    </template>
                </UPageCard>
            </UPageGrid>
        </UPageSection>
    </div>
</template>
