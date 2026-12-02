const portfolioRedirect = document.querySelector('[data-legacy-redirect]');
const isLocalFile = location.protocol === 'file:';

function followPortfolioRedirect(target) {
    target.search = location.search;
    target.hash = location.hash;
    location.replace(target.href);
}

if (portfolioRedirect) {
    const target = new URL(portfolioRedirect.href);
    if (isLocalFile) target.pathname += 'index.html';
    followPortfolioRedirect(target);
} else if (isLocalFile) {
    for (const link of document.querySelectorAll('a[href]')) {
        if (link.protocol === 'file:' && link.pathname.endsWith('/')) {
            link.pathname += 'index.html';
        }
    }
} else if ((location.protocol === 'http:' || location.protocol === 'https:') && location.pathname.endsWith('/index.html')) {
    followPortfolioRedirect(new URL('./', location.href));
}
