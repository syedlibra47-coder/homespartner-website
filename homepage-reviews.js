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

  // ----- Text reviews (paginated carousel) -----
  const prevBtn = document.getElementById('reviewsPrev');
  const nextBtn = document.getElementById('reviewsNext');
  const dotsEl = document.getElementById('reviewsDots');
  const featured = all.filter(t => t.featured);
  const shown = featured.length ? featured : all;

  function initials(name) {
    return String(name || '').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  }

  function cardsPerPage() {
    const w = window.innerWidth;
    return w <= 720 ? 1 : w <= 980 ? 2 : 3;
  }

  function cardHtml(t) {
    const avatar = t.authorPhotoUrl
      ? `<img src="${esc(t.authorPhotoUrl)}" alt="${esc(t.authorName)}">`
      : esc(initials(t.authorName));
    return `
    <div class="review-card reveal">
      <div class="review-card-head">
        <div class="review-card-avatar">${avatar}</div>
        <div>
          <div class="review-card-author">${esc(t.authorName)}</div>
          ${t.authorContext ? `<div class="review-card-context">${esc(t.authorContext)}</div>` : ''}
          <div class="review-card-stars">${starString(t.rating)}</div>
        </div>
      </div>
      <div class="review-card-quote">&#8220;</div>
      <p class="review-card-text">${esc(t.reviewText)}</p>
      <button type="button" class="review-card-more">Read More <svg viewBox="0 0 24 24" fill="none"><path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      ${t.source ? `<div class="review-card-source">via ${esc(t.source)}</div>` : ''}
    </div>`;
  }

  let perPage = cardsPerPage();
  let pageIndex = 0;

  function render() {
    const pages = [];
    for (let i = 0; i < shown.length; i += perPage) pages.push(shown.slice(i, i + perPage));
    gridEl.innerHTML = pages.map(group => `<div class="reviews-page">${group.map(cardHtml).join('')}</div>`).join('');
    dotsEl.innerHTML = pages.map((_, i) => `<button type="button" class="reviews-dot${i === 0 ? ' is-active' : ''}" data-page="${i}" aria-label="Go to slide ${i + 1}"></button>`).join('');

    gridEl.querySelectorAll('.review-card-text').forEach(textEl => {
      // Only show "Read More" when the text actually overflows the clamp
      const btn = textEl.nextElementSibling;
      requestAnimationFrame(() => {
        if (textEl.scrollHeight <= textEl.clientHeight + 2) btn.style.display = 'none';
      });
    });
    gridEl.querySelectorAll('.review-card-more').forEach(btn => {
      btn.addEventListener('click', () => {
        const textEl = btn.previousElementSibling;
        const expanded = textEl.classList.toggle('is-expanded');
        btn.classList.toggle('is-expanded', expanded);
        btn.firstChild.textContent = expanded ? 'Read Less ' : 'Read More ';
      });
    });

    goToPage(0, true);
    if (window.initReveal) window.initReveal(gridEl);
  }

  function goToPage(i, instant) {
    const pageCount = dotsEl.children.length;
    pageIndex = Math.max(0, Math.min(i, pageCount - 1));
    gridEl.style.transition = instant ? 'none' : '';
    gridEl.style.transform = `translateX(-${pageIndex * 100}%)`;
    dotsEl.querySelectorAll('.reviews-dot').forEach((d, idx) => d.classList.toggle('is-active', idx === pageIndex));
    prevBtn.disabled = pageIndex === 0;
    nextBtn.disabled = pageIndex === pageCount - 1;
  }

  dotsEl.addEventListener('click', (e) => {
    const dot = e.target.closest('.reviews-dot');
    if (dot) goToPage(Number(dot.dataset.page));
  });
  prevBtn.addEventListener('click', () => goToPage(pageIndex - 1));
  nextBtn.addEventListener('click', () => goToPage(pageIndex + 1));

  window.addEventListener('resize', () => {
    const next = cardsPerPage();
    if (next !== perPage) { perPage = next; render(); }
  });

  render();
})();
