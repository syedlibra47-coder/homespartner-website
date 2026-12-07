// "What We Do" -- icon-led rows, no photography. Deliberately different
// from the photo-card pattern used for Listings, Off-Plan and Team, so the
// page has some visual rhythm instead of every section looking the same.
(async function () {
  if (window.dataReady) await window.dataReady;

  const grid = document.getElementById('serviceGridHome');
  if (!grid || !window.SERVICES_DATA) return;

  const services = [...window.SERVICES_DATA].sort((a, b) => a.sortOrder - b.sortOrder);

  const serviceIcons = {
    'buying': '<path d="M3 11.5 12 4l9 7.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    'rent': '<circle cx="8" cy="15" r="3.2" stroke="currentColor" stroke-width="1.8"/><path d="M10.3 12.7 19.5 3.5M17 3.5l2.5 2.5M14.5 6l2 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    'sell': '<path d="M3 11V5a2 2 0 0 1 2-2h6l10 10a2 2 0 0 1 0 2.8l-6.2 6.2a2 2 0 0 1-2.8 0L2 12" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="7.5" cy="7.5" r="1.3" stroke="currentColor" stroke-width="1.6"/>',
    'offplan-projects': '<rect x="4" y="10" width="6" height="10" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><rect x="13" y="4" width="7" height="16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M6.5 13h1M6.5 16h1M15.5 7h1M15.5 10h1M15.5 13h1M15.5 16h1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    'property-management': '<path d="M12 3 4.5 6v6c0 5 3.3 8.3 7.5 9 4.2-.7 7.5-4 7.5-9V6L12 3Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m9 12 2 2 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    'property-maintenance': '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5v3h3L12.3 14.7a4 4 0 0 0 5.4-5.4l-3 3-2-2 3-3Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>'
  };
  const fallbackIcon = '<circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.8"/>';

  grid.innerHTML = services.map((s, i) => {
    const href = s.id === 'offplan-projects' ? 'offplan-listings.html' : `services.html#${s.id}`;
    const icon = serviceIcons[s.id] || fallbackIcon;
    const description = s.pageDescription || s.cardSummary || '';
    return `
    <a href="${href}" class="service-row reveal" data-service-id="${s.id}">
      <span class="service-row-ghost" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
      <span class="service-row-icon"><svg viewBox="0 0 24 24" fill="none">${icon}</svg></span>
      <span class="service-row-index">${String(i + 1).padStart(2, '0')}</span>
      <h3 class="service-row-title">${s.title}</h3>
      <p class="service-row-desc">${description}</p>
      <span class="service-row-link">${s.ctaLabel || 'Learn More'}
        <svg viewBox="0 0 24 24" fill="none"><path d="M7 17 17 7M17 7H8M17 7v9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </span>
    </a>`;
  }).join('');

  if (window.initReveal) window.initReveal(grid);
})();
