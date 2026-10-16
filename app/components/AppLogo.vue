<script setup lang="ts">
const { variant = 'full' } = defineProps<{
    variant?: 'full' | 'short';
}>();
</script>

<template>
    <NuxtLink
        to="/"
        aria-label="Jorqensen – home"
        class="font-logo text-[1.3125rem] font-bold tracking-[0.06em] whitespace-nowrap text-highlighted"
    >JOR<span
        class="ms-[0.1em] text-primary italic"
        :class="{ 'me-[0.03em]': variant === 'full' }"
    >Q</span><template v-if="variant === 'full'">ENSEN</template></NuxtLink>
</template>
