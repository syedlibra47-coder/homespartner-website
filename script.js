const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

const WHATSAPP_NUMBER = (window.CONTACT_CONTENT_DATA && window.CONTACT_CONTENT_DATA.whatsappNumber) || '971500000000';
document.querySelectorAll('.whatsapp-btn[data-property]').forEach(btn => {
  const message = `Hi, I'm interested in ${btn.dataset.property}. Could you share more details?`;
  btn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
});

const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 10);
});

const navToggle = document.getElementById('navToggle');
const mainNav = document.getElementById('mainNav');
navToggle.addEventListener('click', () => mainNav.classList.toggle('open'));
mainNav.addEventListener('click', (e) => { if (e.target.tagName === 'A') mainNav.classList.remove('open'); });

// ===== Search bar Buy/Rent/Off-Plan toggle =====
const searchToggle = document.getElementById('searchToggle');
if (searchToggle) {
  const pills = searchToggle.querySelectorAll('.toggle-pill');
  const highlight = document.getElementById('toggleHighlight');
  const movePill = (pill) => {
    highlight.style.width = `${pill.offsetWidth}px`;
    highlight.style.transform = `translateX(${pill.offsetLeft - 4}px)`;
  };
  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      pills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      movePill(pill);
    });
  });
  window.addEventListener('load', () => movePill(searchToggle.querySelector('.toggle-pill.active')));
}

// ===== Carousel arrow controls =====
function carouselStep(track) {
  const card = track.querySelector(':scope > *');
  if (!card) return 340;
  const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 26;
  return card.getBoundingClientRect().width + gap;
}
document.querySelectorAll('[data-carousel-prev]').forEach(btn => {
  btn.addEventListener('click', () => {
    const track = document.getElementById(btn.dataset.carouselPrev);
    track.scrollBy({ left: -carouselStep(track), behavior: 'smooth' });
  });
});
document.querySelectorAll('[data-carousel-next]').forEach(btn => {
  btn.addEventListener('click', () => {
    const track = document.getElementById(btn.dataset.carouselNext);
    track.scrollBy({ left: carouselStep(track), behavior: 'smooth' });
  });
});

// ===== Scroll reveal =====
// A single observer shared sitewide. Static .reveal elements present at load
// are picked up immediately below; any script that injects more content
// later (card grids, carousels, etc.) calls window.initReveal(container) to
// bring its new .reveal elements into the same system, staggered by their
// position among siblings so a grid cascades in rather than popping at once.
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

window.initReveal = function (root) {
  const scope = root || document;
  const siblingIndex = new Map();
  scope.querySelectorAll('.reveal:not(.reveal-bound)').forEach(el => {
    el.classList.add('reveal-bound');
    const parent = el.parentElement;
    const index = siblingIndex.get(parent) || 0;
    siblingIndex.set(parent, index + 1);
    if (!el.style.transitionDelay) el.style.transitionDelay = Math.min(index * 70, 420) + 'ms';
    revealObserver.observe(el);
  });
};

window.initReveal();

// ===== Carousel edge fade =====
// Softens the hard cut where a partially-scrolled card meets the row's
// edge, instead of it looking chopped off mid-card. Only fades the side
// that still has more to scroll toward, so a fully-scrolled end shows
// its last card at full opacity.
function updateCarouselFade(track) {
  const max = track.scrollWidth - track.clientWidth;
  const fade = 36;
  const edge = 'rgba(0,0,0,0.55)';
  const canLeft = max > 1 && track.scrollLeft > 4;
  const canRight = max > 1 && track.scrollLeft < max - 4;
  let mask = 'none';
  if (canLeft && canRight) mask = `linear-gradient(to right, ${edge} 0, #000 ${fade}px, #000 calc(100% - ${fade}px), ${edge} 100%)`;
  else if (canRight) mask = `linear-gradient(to right, #000 calc(100% - ${fade}px), ${edge} 100%)`;
  else if (canLeft) mask = `linear-gradient(to left, #000 calc(100% - ${fade}px), ${edge} 100%)`;
  track.style.webkitMaskImage = mask;
  track.style.maskImage = mask;
}
function initCarouselFade(root) {
  const scope = root || document;
  const tracks = [];
  if (scope.classList && scope.classList.contains('carousel-track')) tracks.push(scope);
  if (scope.querySelectorAll) tracks.push(...scope.querySelectorAll('.carousel-track'));
  tracks.forEach(track => {
    if (!track.dataset.fadeBound) {
      track.dataset.fadeBound = '1';
      let ticking = false;
      track.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => { updateCarouselFade(track); ticking = false; });
      }, { passive: true });
    }
    updateCarouselFade(track);
  });
}
const baseInitReveal = window.initReveal;
window.initReveal = function (root) {
  baseInitReveal(root);
  initCarouselFade(root);
};
window.addEventListener('resize', () => initCarouselFade(document));

// ===== YouTube click-to-play =====
document.querySelectorAll('.youtube-card[data-video-id]').forEach(card => {
  const thumb = card.querySelector('.youtube-thumb');
  thumb.addEventListener('click', () => {
    const videoId = card.dataset.videoId;
    thumb.innerHTML = `<iframe src="https://www.youtube.com/embed/${videoId}?autoplay=1" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
  }, { once: true });
});

// ===== Listing card click-through to detail page =====
document.querySelectorAll('.listing-card[data-listing-id]').forEach(card => {
  card.style.cursor = 'pointer';
  card.addEventListener('click', (e) => {
    if (e.target.closest('a, button, input, select, textarea')) return;
    window.location.href = `listing-detail.html?id=${card.dataset.listingId}`;
  });
});

// ===== Off-plan project card click-through to detail page =====
document.querySelectorAll('.offplan-project[data-offplan-id]').forEach(card => {
  card.style.cursor = 'pointer';
  card.addEventListener('click', (e) => {
    if (e.target.closest('a, button, input, select, textarea')) return;
    window.location.href = `offplan-detail.html?id=${card.dataset.offplanId}`;
  });
});

