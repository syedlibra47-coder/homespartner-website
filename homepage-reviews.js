(async function () {
  if (window.dataReady) await window.dataReady;

  const section = document.getElementById('reviews');
  const ratedLabelEl = document.getElementById('reviewsRatedLabel');
  const gridEl = document.getElementById('reviewsGrid');
  const videosWrap = document.getElementById('reviewsVideosWrap');
  const videoTrack = document.getElementById('reviewsVideoTrack');
  const pauseBtn = document.getElementById('reviewsPauseBtn');
  if (!section || !gridEl) return;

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
  if (ratedLabelEl) ratedLabelEl.textContent = `Rated ${avg.toFixed(1)} on Google`;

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

  // ----- Text reviews (continuous auto-scrolling marquee) -----
  const featured = all.filter(t => t.featured);
  const shown = featured.length ? featured : all;

  function cardHtml(t) {
    return `
    <div class="review-card">
      <div class="review-card-stars">${starString(t.rating)}</div>
      <p class="review-card-text">&#8220;${esc(t.reviewText)}&#8221;</p>
      <div class="review-card-author">${esc(t.authorName)}</div>
      ${t.source ? `<div class="review-card-source">${esc(t.source.toUpperCase())} Review</div>` : ''}
    </div>`;
  }

  if (shown.length) {
    // Duplicated once so the looped translateX(-50%) animation is seamless.
    const cardsHtml = shown.map(cardHtml).join('');
    gridEl.innerHTML = cardsHtml + cardsHtml;

    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => {
        const paused = gridEl.classList.toggle('is-paused');
        pauseBtn.classList.toggle('is-paused', paused);
        pauseBtn.querySelector('span').textContent = paused ? 'Resume Reviews' : 'Pause Reviews';
      });
    }
  }
})();
