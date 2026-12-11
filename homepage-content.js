(async function () {
  if (window.dataReady) await window.dataReady;

  const c = window.HOMEPAGE_CONTENT_DATA;
  if (!c) return;

  const setText = (id, value) => { const el = document.getElementById(id); if (el && value != null) el.textContent = value; };

  // ----- Hero -----
  setText('heroBadgeText', c.heroBadgeText);
  const heroHeadingEl = document.getElementById('heroHeading');
  if (heroHeadingEl && c.heroHeading) {
    // A literal line break in the admin text forces a line break here too;
    // the gold accent always falls on the last word of the final line.
    const lines = c.heroHeading.split('\n').map(l => l.trim()).filter(Boolean);
    heroHeadingEl.textContent = '';
    lines.forEach((line, i) => {
      const words = line.split(/\s+/);
      const isLastLine = i === lines.length - 1;
      if (!isLastLine) {
        heroHeadingEl.append(document.createTextNode(line));
        heroHeadingEl.appendChild(document.createElement('br'));
        return;
      }
      const lastWord = words.pop();
      heroHeadingEl.append(document.createTextNode(words.length ? words.join(' ') + ' ' : ''));
      const accentSpan = document.createElement('span');
      accentSpan.className = 'hero-heading-accent';
      accentSpan.textContent = lastWord;
      heroHeadingEl.appendChild(accentSpan);
    });
  }
  const heroSubtitleEl = document.getElementById('heroSubtitle');
  if (heroSubtitleEl) {
    const subtitle = (c.heroSubtitle || '').trim();
    if (subtitle) {
      // A literal line break in the admin text forces a line break here too.
      const lines = subtitle.split('\n').map(l => l.trim()).filter(Boolean);
      heroSubtitleEl.textContent = '';
      lines.forEach((line, i) => {
        heroSubtitleEl.append(document.createTextNode(line));
        if (i < lines.length - 1) heroSubtitleEl.appendChild(document.createElement('br'));
      });
      heroSubtitleEl.style.display = '';
    } else {
      heroSubtitleEl.style.display = 'none';
    }
  }

  // ----- Hero overlay tint/opacity (admin-adjustable, over the background photo/video) -----
  const heroEl = document.querySelector('.hero');
  if (heroEl && c.heroOverlayColor) {
    const opacityPct = c.heroOverlayOpacity != null ? c.heroOverlayOpacity : 80;
    const alphaHex = Math.round(Math.max(0, Math.min(100, opacityPct)) / 100 * 255).toString(16).padStart(2, '0').toUpperCase();
    heroEl.style.setProperty('--hero-overlay', `${c.heroOverlayColor}${alphaHex}`);
  }

  // ----- Hero background (uploaded image, or a YouTube video) -----
  const heroBgMedia = document.getElementById('heroBgMedia');
  if (heroBgMedia) {
    if (c.heroBgType === 'video' && c.heroBgVideoId) {
      heroBgMedia.innerHTML = `<iframe src="https://www.youtube.com/embed/${c.heroBgVideoId}?autoplay=1&mute=1&loop=1&playlist=${c.heroBgVideoId}&controls=0&showinfo=0&modestbranding=1&rel=0&playsinline=1" allow="autoplay; encrypted-media" title="Background video"></iframe>`;
      const sizeHeroVideo = () => {
        const iframe = heroBgMedia.querySelector('iframe');
        if (!iframe) return;
        const w = heroBgMedia.clientWidth, h = heroBgMedia.clientHeight;
        const ratio = 16 / 9;
        if (w / h > ratio) {
          iframe.style.width = w + 'px';
          iframe.style.height = Math.ceil(w / ratio) + 'px';
        } else {
          iframe.style.height = h + 'px';
          iframe.style.width = Math.ceil(h * ratio) + 'px';
        }
      };
      sizeHeroVideo();
      window.addEventListener('resize', sizeHeroVideo);
    } else if (c.heroBgImage) {
      heroBgMedia.innerHTML = `<img src="${c.heroBgImage}" alt="" class="hero-photo">`;
    }
  }

  // ----- Hero search: placeholder + filter dropdowns -----
  const heroSearchInput = document.getElementById('heroSearchInput');
  if (heroSearchInput && c.heroSearchPlaceholder) heroSearchInput.placeholder = c.heroSearchPlaceholder;

  const heroFiltersRow = document.getElementById('heroFiltersRow');
  if (heroFiltersRow && c.heroFilters) {
    // A small leading icon per filter, matching the Location field's pin,
    // so every field in the bar reads consistently rather than just the
    // first one looking "designed".
    const filterIcons = {
      category: '<rect x="4" y="10" width="7" height="10" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><rect x="13" y="4" width="7" height="16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
      beds: '<path d="M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 18v2M21 18v2M3 12V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
      price: '<path d="M12 3v18M16.5 7c0-1.7-2-3-4.5-3s-4.5 1.3-4.5 3 2 2.5 4.5 3 4.5 1.3 4.5 3-2 3-4.5 3-4.5-1.3-4.5-3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'
    };
    const fallbackFilterIcon = '<circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.8"/>';
    // Some admin-entered filters leave matchField blank, so fall back to
    // guessing from the label text rather than showing a generic dot.
    const iconFor = (f) => {
      if (filterIcons[f.matchField]) return filterIcons[f.matchField];
      const label = (f.label || '').toLowerCase();
      if (label.includes('price')) return filterIcons.price;
      if (label.includes('bed')) return filterIcons.beds;
      if (label.includes('type') || label.includes('property')) return filterIcons.category;
      return fallbackFilterIcon;
    };

    heroFiltersRow.innerHTML = c.heroFilters.map(f => `
      <div class="search-field">
        <span class="search-field-label">${f.label}</span>
        <div class="search-field-control">
          <svg viewBox="0 0 24 24" fill="none">${iconFor(f)}</svg>
          <select data-match="${f.matchField || ''}">
            <option>Any</option>
            ${(f.options || []).map(o => `<option>${o}</option>`).join('')}
          </select>
          <svg class="field-chevron" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>
      </div>`).join('');
  }

  // ----- Hero search: Buy/Rent/Off-Plan + filters hand off to Listings / Off-Plan pages -----
  const searchToggle = document.getElementById('searchToggle');
  const searchBtn = document.querySelector('.search-panel .search-btn');
  if (searchToggle && searchBtn) {
    const normalizeBeds = (value) => {
      if (/stud/i.test(value)) return '0';
      const n = parseInt(value, 10);
      if (isNaN(n)) return '';
      return String(Math.min(n, 4));
    };

    const priceBracket = (value) => {
      const v = value.toLowerCase();
      if (v.includes('under')) return { max: 1000000 };
      if (v.includes('+')) return { min: parseFloat(v) * 1000000 };
      const parts = v.match(/([\d.]+)\s*m?\s*-\s*([\d.]+)\s*m?/);
      if (parts) return { min: parseFloat(parts[1]) * 1000000, max: parseFloat(parts[2]) * 1000000 };
      return null;
    };

    const runSearch = () => {
      const mode = (searchToggle.querySelector('.toggle-pill.active') || {}).dataset?.mode || 'buy';
      const params = new URLSearchParams();
      const q = heroSearchInput ? heroSearchInput.value.trim() : '';
      if (q) params.set('q', q);

      document.querySelectorAll('#heroFiltersRow select').forEach(sel => {
        const match = sel.dataset.match;
        if (!match || !sel.value || sel.selectedIndex === 0) return;
        if (match === 'beds') {
          const norm = normalizeBeds(sel.value);
          if (norm) params.set('beds', norm);
        } else if (match === 'category') {
          params.set('category', sel.value);
        } else if (match === 'price' && mode !== 'offplan') {
          const range = priceBracket(sel.value);
          if (range) {
            if (range.min != null) params.set('priceMin', range.min);
            if (range.max != null) params.set('priceMax', range.max);
          }
        }
      });

      if (mode === 'offplan') {
        window.location.href = 'offplan-listings.html?' + params.toString();
      } else {
        params.set('status', mode === 'rent' ? 'rent' : 'sale');
        window.location.href = 'listings.html?' + params.toString();
      }
    };

    searchBtn.addEventListener('click', runSearch);
    if (heroSearchInput) {
      heroSearchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); runSearch(); }
      });
    }
  }

  // ----- Stats (with count-up animation) -----
  const statsStrip = document.getElementById('heroStatsStrip');
  if (statsStrip && c.stats) {
    statsStrip.innerHTML = c.stats.map(s => `
      <div class="stat"><span class="stat-num" data-count="${s.number}" data-suffix="${s.suffix || ''}">0</span><span class="stat-label">${s.label}</span></div>`).join('');

    const animateCount = (el) => {
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      const duration = 1200;
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target).toLocaleString() + suffix;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const statObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          statObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    statsStrip.querySelectorAll('.stat-num[data-count]').forEach(el => statObserver.observe(el));
  }

  // ----- Section headings -----
  setText('servicesEyebrow', c.servicesEyebrow);
  setText('servicesHeading', c.servicesHeading);
  setText('servicesSubtitle', c.servicesSubtitle);
  setText('listingsEyebrow', c.listingsEyebrow);
  setText('listingsHeading', c.listingsHeading);
  setText('listingsSubtitle', c.listingsSubtitle);
  setText('offplanEyebrow', c.offplanEyebrow);
  setText('offplanHeading', c.offplanHeading);
  setText('offplanSubtitle', c.offplanSubtitle);
  setText('officesEyebrow', c.officesEyebrow);
  setText('officesHeading', c.officesHeading);
  setText('officesSubtitle', c.officesSubtitle);
  setText('youtubeEyebrow', c.youtubeEyebrow);
  setText('youtubeHeading', c.youtubeHeading);
  setText('youtubeSubtitle', c.youtubeSubtitle);
  setText('whyusEyebrow', c.whyusEyebrow);
  setText('whyusHeading', c.whyusHeading);
  setText('whyusSubtitle', c.whyusSubtitle);
  setText('teamEyebrow', c.teamEyebrow);
  setText('teamHeading', c.teamHeading);
  setText('teamSubtitle', c.teamSubtitle);
  setText('awardsEyebrow', c.awardsEyebrow);
  const awardsHeadingEl = document.getElementById('awardsHeading');
  if (awardsHeadingEl && c.awardsHeading) {
    const words = c.awardsHeading.trim().split(/\s+/);
    const firstWord = words.shift();
    awardsHeadingEl.textContent = '';
    awardsHeadingEl.append(document.createTextNode(firstWord + (words.length ? ' ' : '')));
    const accentSpan = document.createElement('span');
    accentSpan.className = 'awards-heading-accent';
    accentSpan.textContent = words.join(' ');
    awardsHeadingEl.appendChild(accentSpan);
  }
  setText('awardsSubtitle', c.awardsSubtitle);
  setText('ctaHeading', c.ctaHeading);
  setText('ctaSubtitle', c.ctaSubtitle);

  // ----- Why-us grid -----
  const whyusGrid = document.getElementById('whyusGrid');
  if (whyusGrid && c.whyusItems) {
    whyusGrid.innerHTML = c.whyusItems.map(item => `
      <div class="why-item"><h4>${item.title}</h4><p>${item.description}</p></div>`).join('');
  }

  // ----- Awards & recognition (hidden entirely until real awards are added) -----
  const awardsSection = document.getElementById('awards');
  const awardsGrid = document.getElementById('awardsGrid');
  if (awardsSection && awardsGrid) {
    if (c.awards && c.awards.length) {
      awardsGrid.innerHTML = c.awards.map(a => {
        const meta = [a.issuer, a.year].filter(Boolean).join(' · ');
        const media = a.imageUrl
          ? `<div class="award-image"><img src="${a.imageUrl}" alt="${a.title}" loading="lazy"></div>`
          : (() => {
              const iconSvg = (window.ICON_LIBRARY && window.ICON_LIBRARY[a.icon]) || (window.ICON_LIBRARY && window.ICON_LIBRARY.award) || '';
              return `<span class="award-badge"><svg viewBox="0 0 24 24" fill="none">${iconSvg}</svg></span>`;
            })();
        return `
        <div class="award-card reveal">
          ${media}
          <h4>${a.title}</h4>
          ${meta ? `<span class="award-meta">${meta}</span>` : ''}
        </div>`;
      }).join('');
      if (window.initReveal) window.initReveal(awardsGrid);
      awardsSection.style.display = '';

      // Auto-advancing slider -- always moves forward, one card at a time,
      // and loops seamlessly: the first few cards are cloned onto the end
      // of the track, so when the clones scroll into view it looks
      // identical to the real start, and we snap back to position 0
      // (invisibly, since the content is pixel-identical) right before
      // continuing forward -- never a visible jump backwards.
      const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduceMotion) {
        const realCards = [...awardsGrid.querySelectorAll('.award-card')];
        const realCount = realCards.length;
        const maxPerView = 4; // matches the desktop breakpoint, the largest of any screen size
        const cloneCount = Math.min(maxPerView, realCount);
        if (cloneCount > 0 && realCount > maxPerView) {
          for (let i = 0; i < cloneCount; i++) {
            const clone = realCards[i].cloneNode(true);
            clone.setAttribute('aria-hidden', 'true');
            awardsGrid.appendChild(clone);
          }
        }

        let awardsAutoTimer = null;
        let awardsIndex = 0;
        const awardsStep = () => {
          const card = awardsGrid.querySelector('.award-card');
          if (!card) return 0;
          const gap = parseFloat(getComputedStyle(awardsGrid).columnGap || getComputedStyle(awardsGrid).gap) || 28;
          return card.getBoundingClientRect().width + gap;
        };
        const awardsAdvance = () => {
          const step = awardsStep();
          if (step <= 0) return;
          if (awardsIndex >= realCount) {
            // Sitting on the clone-mirrored view -- jump back instantly
            // (identical pixels, so nothing visibly moves) then keep going.
            awardsGrid.scrollTo({ left: 0, behavior: 'instant' });
            awardsIndex = 0;
          }
          awardsIndex += 1;
          awardsGrid.scrollTo({ left: awardsIndex * step, behavior: 'smooth' });
        };
        const stopAwardsAuto = () => { if (awardsAutoTimer) clearInterval(awardsAutoTimer); };
        const startAwardsAuto = () => {
          stopAwardsAuto();
          // Resync to wherever a manual scroll/click left it, so resuming
          // never jumps.
          const step = awardsStep();
          if (step > 0) awardsIndex = Math.round(awardsGrid.scrollLeft / step) % (realCount + 1);
          awardsAutoTimer = setInterval(awardsAdvance, 3000);
        };
        startAwardsAuto();
        awardsGrid.addEventListener('mouseenter', stopAwardsAuto);
        awardsGrid.addEventListener('mouseleave', startAwardsAuto);
        awardsGrid.addEventListener('touchstart', stopAwardsAuto, { passive: true });
        document.querySelectorAll('[data-carousel-prev="awardsGrid"], [data-carousel-next="awardsGrid"]').forEach(btn => {
          btn.addEventListener('click', () => { stopAwardsAuto(); setTimeout(startAwardsAuto, 6000); });
        });
      }
    } else {
      awardsSection.style.display = 'none';
    }
  }

  // ----- Offices: teaser cards + map (reuses the same offices table as contact.html) -----
  const officeGrid = document.getElementById('officeGridHome');
  if (officeGrid && window.OFFICES_DATA) {
    const offices = [...window.OFFICES_DATA].sort((a, b) => a.sortOrder - b.sortOrder);
    officeGrid.innerHTML = offices.map(o => {
      const methods = [];
      if (o.phoneDisplay && o.phone) {
        methods.push(`<a href="tel:+${o.phone}" class="office-card-method">
          <svg viewBox="0 0 24 24" fill="none"><path d="M4 5c0-.6.4-1 1-1h3.1c.5 0 .9.3 1 .8l.9 3.4c.1.4 0 .9-.4 1.1L8 10.6c1 2.3 2.9 4.2 5.2 5.2l1.3-1.6c.3-.3.7-.4 1.1-.4l3.4.9c.5.1.8.5.8 1V19c0 .6-.4 1-1 1h-1C9.9 20 4 14.1 4 6V5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>
          ${o.phoneDisplay}
        </a>`);
      }
      if (o.email) {
        methods.push(`<a href="mailto:${o.email}" class="office-card-method">
          <svg viewBox="0 0 24 24" fill="none"><rect x="3.5" y="5.5" width="17" height="13" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="m4.5 7 7.5 6 7.5-6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          ${o.email}
        </a>`);
      }
      return `
      <div class="office-card${o.isHub ? ' office-card--hub' : ''} reveal">
        <div class="office-card-label">
          <svg viewBox="0 0 24 24" fill="none"><path d="M5 21V5a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v16M5 21h14M5 21h-1.5M19 21h1.5M9 8h2M13 8h2M9 12h2M13 12h2M9 16h2M13 16h2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
          ${o.badgeLabel}
        </div>
        <h3>${o.title}</h3>
        <p class="office-card-address">
          <svg viewBox="0 0 24 24" fill="none"><path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="9.5" r="2.2" stroke="currentColor" stroke-width="1.6"/></svg>
          <span>${o.address}</span>
        </p>
        ${methods.length ? `<div class="office-card-methods">${methods.join('')}</div>` : ''}
      </div>`;
    }).join('');
    if (window.initReveal) window.initReveal(officeGrid);

    if (window.renderOfficeMap) window.renderOfficeMap(offices, 'mapRouteLines', 'mapNodes');
  }
})();
