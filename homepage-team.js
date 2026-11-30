// Homepage "Meet The Team" teaser — reuses the same AGENTS_DATA as the full
// agents directory (agents.html) so there's one place to manage profiles.
(async function () {
  if (window.dataReady) await window.dataReady;

  const grid = document.getElementById('teamGrid');
  if (!grid || !window.AGENTS_DATA) return;

  const agents = [...window.AGENTS_DATA].sort((a, b) => a.sortOrder - b.sortOrder).slice(0, 4);
  if (!agents.length) return;

  function initials(name) {
    return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  }

  grid.innerHTML = agents.map(a => {
    const image = a.photoUrl
      ? `<img src="${a.photoUrl}" alt="${a.name}">`
      : `<span class="team-card-initials">${initials(a.name)}</span>`;
    const specialty = a.specialties && a.specialties.length ? `<p class="team-card-specialty">${a.specialties[0]}</p>` : '';
    return `
    <a href="agent-detail.html?id=${a.id}" class="team-card reveal">
      <div class="team-card-image">
        ${image}
        <div class="team-card-overlay">
          <p class="team-card-role">${a.title}</p>
          <h3>${a.name}</h3>
          ${specialty}
        </div>
      </div>
    </a>`;
  }).join('');

  if (window.initReveal) window.initReveal(grid);
})();
