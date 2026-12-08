import { defineAsyncComponent } from 'vue';
import { between, defineSeason } from '../define';

export default defineSeason({
    id: 'christmas',
    label: 'Snow',
    icon: 'i-ph-snowflake-duotone',
    isActive: between('12-01', '01-06'),
    component: defineAsyncComponent(() => import('./SnowFall.vue')),
});
