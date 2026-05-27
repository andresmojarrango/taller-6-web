/* ==========================================
   planeta.js  –  Planet Detail Page
   ========================================== */

const BASE    = 'https://dragonball-api.com/api';
const content = document.getElementById('content');

/* ── GET ID FROM URL ── */
const params   = new URLSearchParams(window.location.search);
const planetId = params.get('id');

if (!planetId) {
  content.innerHTML = `<div class="state-msg">&#9888; No se especificó un planeta. <a href="index.html">Volver</a></div>`;
} else {
  loadPlanet(planetId);
}

/* ── LOAD PLANET ── */
async function loadPlanet(id) {
  try {
    const res    = await fetch(`${BASE}/planets/${id}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const planet = await res.json();

    document.title = `${planet.name} – Dragon Ball Z`;
    render(planet);
  } catch (err) {
    content.innerHTML = `<div class="state-msg">&#9888; Error al cargar el planeta: ${err.message}</div>`;
  }
}

/* ── RENDER ── */
function render(planet) {
  const statusClass = planet.isDestroyed ? 'status-destroyed' : 'status-alive';
  const statusText  = planet.isDestroyed ? '&#128165; Destruido' : '&#127758; Existente';

  // Characters from the planet
  let charsHtml = '';
  if (planet.characters && planet.characters.length > 0) {
    const items = planet.characters.map(char => `
      <div class="char-card" onclick="irPersonaje(${char.id})" title="Ver ${char.name}">
        <div class="char-img-wrap">
          <img class="char-img" src="${char.image}" alt="${char.name}" loading="lazy"
               onerror="this.src='https://dragonball-api.com/characters/goku_normal.webp'"/>
        </div>
        <div class="char-info">
          <div class="char-name">${char.name}</div>
          <div class="char-race">${char.race || 'Unknown'}</div>
          <div class="char-affil">${buildBadge(char.affiliation)}</div>
        </div>
      </div>`).join('');
    charsHtml = `
      <div class="section-label" style="margin-top:32px;margin-bottom:14px">
        &#128100; Personajes de ${planet.name}
      </div>
      <div class="chars-from-planet">${items}</div>`;
  } else {
    charsHtml = `
      <div class="section-label" style="margin-top:32px;margin-bottom:10px">
        &#128100; Personajes de ${planet.name}
      </div>
      <p style="color:var(--text-muted);font-size:0.9rem;">Ningún personaje registrado en este planeta.</p>`;
  }

  content.innerHTML = `
    <div class="detail-card" style="padding:28px 28px 32px;">

      <!-- HERO -->
      <div class="planet-detail-hero">
        <div class="planet-img-wrap">
          <img src="${planet.image}" alt="${planet.name}"
               onerror="this.src='https://dragonball-api.com/planetas/Tierra_Dragon_Ball_Z.webp'"/>
        </div>
        <div class="planet-detail-info">
          <h1 class="planet-name">${planet.name}</h1>
          <div>
            <span class="planet-mini-status ${statusClass}">${statusText}</span>
          </div>
          <p class="planet-desc">${planet.description || 'Sin descripción disponible.'}</p>
        </div>
      </div>

      <!-- CHARACTERS -->
      ${charsHtml}

    </div>`;
}

/* ── NAVIGATE TO CHARACTER ── */
function irPersonaje(id) {
  window.location.href = `personaje.html?id=${id}`;
}

/* ── HELPERS ── */
function buildBadge(affiliation) {
  if (!affiliation) return '';
  if (affiliation.toLowerCase().includes('z fighter')) return `<span class="badge badge-z">${affiliation}</span>`;
  if (affiliation.toLowerCase().includes('frieza') || affiliation.toLowerCase().includes('army')) return `<span class="badge badge-fri">${affiliation}</span>`;
  return `<span class="badge badge-other">${affiliation}</span>`;
}
