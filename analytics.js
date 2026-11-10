(() => {
    const umamiWebsiteId = '40e7dc2f-bb29-4b61-b35f-d071eaf25051';
    const pendingActions = [];

    window.trackPortfolioAction = (action) => {
        if (window.umami?.track) {
            window.umami.track('Portfolio Action', {action});
            return;
        }

        pendingActions.push(action);
    };

    document.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;

        const target = event.target.closest('[data-analytics-action]');
        if (target && !target.hasAttribute('disabled')) {
            window.trackPortfolioAction(target.dataset.analyticsAction);
        }
    });

    const umamiScript = document.createElement('script');
    umamiScript.defer = true;
    umamiScript.dataset.websiteId = umamiWebsiteId;
    umamiScript.dataset.domains = 'alonsocuevas.github.io';
    umamiScript.dataset.doNotTrack = 'true';
    umamiScript.dataset.excludeSearch = 'true';
    umamiScript.src = 'https://cloud.umami.is/script.js';
    umamiScript.addEventListener('load', () => {
        pendingActions.splice(0).forEach((action) => {
            window.umami.track('Portfolio Action', {action});
        });
    }, {once: true});
    document.head.appendChild(umamiScript);
})();