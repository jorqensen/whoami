<script setup lang="ts">
const { season, enabled } = useSeason();
</script>

<template>
    <ClientOnly>
        <component
            :is="season.component"
            v-if="season && enabled"
        />
    </ClientOnly>
</template>
