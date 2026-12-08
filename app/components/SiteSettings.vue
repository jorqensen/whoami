<script setup lang="ts">
import type { TabsItem } from '@nuxt/ui';

const colorMode = useColorMode();
const { season, enabled, toggle } = useSeason();

const themes: TabsItem[] = [
    { label: 'Light', value: 'light', icon: 'i-ph-sun-duotone' },
    { label: 'Dark', value: 'dark', icon: 'i-ph-moon-duotone' },
    { label: 'System', value: 'system', icon: 'i-ph-desktop-duotone' },
];
</script>

<template>
    <ClientOnly>
        <UPopover :content="{ align: 'end' }">
            <UButton
                icon="i-ph-palette-duotone"
                aria-label="Appearance"
                color="neutral"
                variant="ghost"
                size="sm"
                class="rounded-full"
            />

            <template #content>
                <div class="flex w-64 flex-col gap-3 p-3">
                    <div class="flex flex-col gap-1.5">
                        <p class="text-xs font-medium text-muted">
                            Theme
                        </p>
                        <UTabs
                            v-model="colorMode.preference"
                            :items="themes"
                            :content="false"
                            color="neutral"
                            size="xs"
                        />
                    </div>

                    <template v-if="season">
                        <USeparator />

                        <div class="flex flex-col gap-1.5">
                            <p class="text-xs font-medium text-muted">
                                Seasonal
                            </p>
                            <div class="flex items-center justify-between">
                                <span class="flex items-center gap-2 text-sm">
                                    <UIcon
                                        :name="season.icon"
                                        class="size-4 text-muted"
                                    />
                                    {{ season.label }}
                                </span>
                                <USwitch
                                    :model-value="enabled"
                                    :aria-label="season.label"
                                    @update:model-value="toggle"
                                />
                            </div>
                        </div>
                    </template>
                </div>
            </template>
        </UPopover>
        <template #fallback>
            <div class="size-8" />
        </template>
    </ClientOnly>
</template>
