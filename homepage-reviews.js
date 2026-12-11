(async function () {
  if (window.dataReady) await window.dataReady;

  const section = document.getElementById('reviews');
  const summaryEl = document.getElementById('reviewsSummary');
  const gridEl = document.getElementById('reviewsGrid');
  const videosWrap = document.getElementById('reviewsVideosWrap');
  const videoTrack = document.getElementById('reviewsVideoTrack');
  if (!section || !summaryEl || !gridEl) return;

  const all = window.TESTIMONIALS_DATA || [];
  if (!all.length) { section.style.display = 'none'; return; }

  function starString(rating) {
    const r = Math.max(0, Math.min(5, Math.round(rating)));
    return '★'.repeat(r) + '☆'.repeat(5 - r);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  const avg = all.reduce((sum, t) => sum + (t.rating || 0), 0) / all.length;
  summaryEl.innerHTML = `
    <span class="reviews-summary-score">${avg.toFixed(1)}</span>
    <span class="reviews-summary-stars">${starString(avg)}</span>
    <span class="reviews-summary-count">${all.length} review${all.length === 1 ? '' : 's'}</span>
  `;

  // ----- Video testimonials (click thumbnail to play inline) -----
  const videoTestimonials = all.filter(t => t.videoId && t.featured);
  if (videosWrap && videoTrack && videoTestimonials.length) {
    videosWrap.hidden = false;
    videoTrack.innerHTML = videoTestimonials.map(t => `
      <div class="review-video-card reveal" data-video-id="${esc(t.videoId)}">
        <div class="review-video-thumb">
          <img src="https://i.ytimg.com/vi/${esc(t.videoId)}/hqdefault.jpg" alt="${esc(t.authorName)} video testimonial" loading="lazy">
          <span class="review-video-play">&#9658;</span>
          <div class="review-video-caption">
            <p class="review-video-author">${esc(t.authorName)}</p>
            ${t.authorContext ? `<p class="review-video-context">${esc(t.authorContext)}</p>` : ''}
          </div>
        </div>
      </div>`).join('');
    videoTrack.querySelectorAll('.review-video-card').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.dataset.videoId;
        card.querySelector('.review-video-thumb').innerHTML =
          `<iframe src="https://www.youtube.com/embed/${id}?autoplay=1" title="Video testimonial" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
      }, { once: true });
    });
    if (window.initReveal) window.initReveal(videoTrack);
  }

  // ----- Text reviews -----
  const featured = all.filter(t => t.featured);
  const shown = (featured.length ? featured : all).slice(0, 3);

  gridEl.innerHTML = shown.map(t => `
    <div class="review-card reveal">
      <div class="review-card-stars">${starString(t.rating)}</div>
      <p class="review-card-text">"${esc(t.reviewText)}"</p>
      <div class="review-card-author">${esc(t.authorName)}</div>
      ${t.authorContext ? `<div class="review-card-context">${esc(t.authorContext)}</div>` : ''}
      ${t.source ? `<div class="review-card-source">via ${esc(t.source)}</div>` : ''}
    </div>`).join('');
  if (window.initReveal) window.initReveal(gridEl);
})();
