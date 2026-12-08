import { defineAsyncComponent } from 'vue';
import { between, defineSeason } from '../define';

export default defineSeason({
    id: 'new-year',
    label: 'Fireworks',
    icon: 'i-ph-confetti-duotone',
    isActive: between('12-31', '01-01'),
    component: defineAsyncComponent(() => import('./FireworkShow.vue')),
});
