// "What We Do" sticky stacked scroll-reveal — each service is a full-viewport
// slide, position:sticky, and a direct sibling of the others (see
// .service-slide in styles.css). Sharing one parent is what lets an earlier
// slide stay pinned in place indefinitely -- it never has to move or
// release; it's simply covered once the next slide's turn comes and paints
// over it. Same panel-reveal effect as bytecorp.studio's "What We Do".
(async function () {
  if (window.dataReady) await window.dataReady;

  const stack = document.getElementById('serviceGridHome');
  if (!stack || !window.SERVICES_DATA) return;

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

  stack.innerHTML = services.map((s, i) => {
    const href = s.id === 'offplan-projects' ? 'offplan-listings.html' : `services.html#${s.id}`;
    const image = serviceImages[s.id] || fallbackImage;
    const description = s.pageDescription || s.cardSummary || '';
    return `
    <div class="service-slide" data-service-id="${s.id}" style="z-index:${i + 1}">
      <div class="service-slide-media">
        <img src="${image}" alt="${s.title}" loading="lazy">
      </div>
      <div class="container service-slide-inner">
        <span class="service-slide-index">${String(i + 1).padStart(2, '0')}</span>
        <h3 class="service-slide-title">${s.title}</h3>
        <p class="service-slide-desc">${description}</p>
        <a href="${href}" class="service-slide-link">${s.ctaLabel || 'Learn More'}
          <svg viewBox="0 0 24 24" fill="none"><path d="M7 17 17 7M17 7H8M17 7v9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </a>
      </div>
    </div>`;
  }).join('');
})();
