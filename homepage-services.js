// "What We Do" bento grid -- one large featured tile plus five supporting
// tiles of mixed sizes, each a clickable card linking through to its
// service page (or the off-plan listings page for that one tile).
(async function () {
  if (window.dataReady) await window.dataReady;

  const grid = document.getElementById('serviceGridHome');
  if (!grid || !window.SERVICES_DATA) return;

  const services = [...window.SERVICES_DATA].sort((a, b) => a.sortOrder - b.sortOrder);

  const serviceImages = {
    'buying': 'assets/photos/service-buying.jpg',
    'rent': 'assets/photos/service-rent.webp',
    'sell': 'assets/photos/service-sell.jpg',
    'offplan-projects': 'assets/photos/business-bay.jpg',
    'property-management': 'assets/photos/interior-living.jpg',
    'property-maintenance': 'assets/photos/interior-kitchen.jpg'
  };
  const fallbackImage = 'assets/photos/palm-jumeirah.jpg';

  grid.innerHTML = services.map((s, i) => {
    const href = s.id === 'offplan-projects' ? 'offplan-listings.html' : `services.html#${s.id}`;
    const image = serviceImages[s.id] || fallbackImage;
    const description = s.pageDescription || s.cardSummary || '';
    return `
    <a href="${href}" class="bento-tile reveal" data-service-id="${s.id}">
      <div class="bento-tile-media">
        <img src="${image}" alt="${s.title}" loading="lazy">
      </div>
      <div class="bento-tile-content">
        <span class="bento-tile-index">${String(i + 1).padStart(2, '0')}</span>
        <h3 class="bento-tile-title">${s.title}</h3>
        <p class="bento-tile-desc">${description}</p>
        <span class="bento-tile-link">${s.ctaLabel || 'Learn More'}
          <svg viewBox="0 0 24 24" fill="none"><path d="M7 17 17 7M17 7H8M17 7v9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </span>
      </div>
    </a>`;
  }).join('');

  if (window.initReveal) window.initReveal(grid);
})();
