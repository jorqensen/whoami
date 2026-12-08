// `?season=<id>` previews a season out of its dates; `?season=none` disables seasons.
export default defineNuxtPlugin(() => {
    const override = new URLSearchParams(window.location.search).get('season');

    resolveSeason(new Date(), override);
});
