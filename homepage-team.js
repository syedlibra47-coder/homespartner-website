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
    const avatar = a.photoUrl
      ? `<img src="${a.photoUrl}" alt="${a.name}">`
      : `<span>${initials(a.name)}</span>`;
    const specialty = a.specialties && a.specialties.length ? `<p class="team-card-specialty">${a.specialties[0]}</p>` : '';
    return `
    <a href="agent-detail.html?id=${a.id}" class="team-card reveal">
      <span class="team-avatar${a.photoUrl ? ' team-avatar--photo' : ''}">${avatar}</span>
      <h3>${a.name}</h3>
      <p class="team-card-role">${a.title}</p>
      ${specialty}
    </a>`;
  }).join('');

  if (window.initReveal) window.initReveal(grid);
})();
