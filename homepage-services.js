// "What We Do" -- equal-weight grid, one card per service. Each card gets
// the same treatment (image, index, title, description, link) so no
// service reads as more important than another.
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
    <a href="${href}" class="service-card reveal" data-service-id="${s.id}">
      <div class="service-card-media">
        <img src="${image}" alt="${s.title}" loading="lazy">
      </div>
      <div class="service-card-content">
        <span class="service-card-index">${String(i + 1).padStart(2, '0')}</span>
        <h3 class="service-card-title">${s.title}</h3>
        <p class="service-card-desc">${description}</p>
        <span class="service-card-link">${s.ctaLabel || 'Learn More'}
          <svg viewBox="0 0 24 24" fill="none"><path d="M7 17 17 7M17 7H8M17 7v9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </span>
      </div>
    </a>`;
  }).join('');

  if (window.initReveal) window.initReveal(grid);
})();
