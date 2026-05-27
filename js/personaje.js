/* ==========================================
   personaje.js  –  Character Detail Page
   ========================================== */

const BASE    = 'https://dragonball-api.com/api';
const content = document.getElementById('content');

/* ── GET ID FROM URL ── */
const params = new URLSearchParams(window.location.search);
const charId = params.get('id');

if (!charId) {
  content.innerHTML = `<div class="state-msg">&#9888; No se especificó un personaje. <a href="index.html">Volver</a></div>`;
} else {
  loadCharacter(charId);
}

/* ── LOAD CHARACTER ── */
async function loadCharacter(id) {
  try {
    const res  = await fetch(`${BASE}/characters/${id}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const char = await res.json();

    document.title = `${char.name} – Dragon Ball Z`;
    render(char);
  } catch (err) {
    content.innerHTML = `<div class="state-msg">&#9888; Error al cargar el personaje: ${err.message}</div>`;
  }
}

/* ── RENDER ── */
function render(char) {
  const affiliBadge = buildBadge(char.affiliation);

  // Transformations HTML
  let transformsHtml = '';
  if (char.transformations && char.transformations.length > 0) {
    const items = char.transformations.map(t => `
      <div class="trans-card">
        <img class="trans-img" src="${t.image}" alt="${t.name}" loading="lazy"
             onerror="this.src='https://dragonball-api.com/characters/goku_normal.webp'"/>
        <div class="trans-name">${t.name}</div>
      </div>`).join('');
    transformsHtml = `
      <div class="transforms-section">
        <div class="section-label">&#9889; Transformaciones</div>
        <div class="transforms-grid">${items}</div>
      </div>`;
  }

  // Origin planet HTML
  let planetHtml = '';
  if (char.originPlanet) {
    const p = char.originPlanet;
    const statusClass = p.isDestroyed ? 'status-destroyed' : 'status-alive';
    const statusText  = p.isDestroyed ? 'Destruido' : 'Existente';
    planetHtml = `
      <div class="planet-section">
        <div class="section-label">&#127758; Planeta de origen</div>
        <div class="planet-mini" onclick="verPlaneta(${p.id})" title="Ver planeta ${p.name}">
          <img class="planet-mini-img" src="${p.image}" alt="${p.name}"
               onerror="this.src='https://dragonball-api.com/planetas/Tierra_Dragon_Ball_Z.webp'"/>
          <div>
            <div class="planet-mini-name">${p.name}</div>
            <span class="planet-mini-status ${statusClass}">${statusText}</span>
          </div>
          <button class="see-planet-btn">Ver planeta &#8594;</button>
        </div>
      </div>`;
  }

  content.innerHTML = `
    <div class="detail-card">

      <!-- HERO: image + stats -->
      <div class="detail-hero">
        <div class="detail-img-col">
          <img class="detail-img" src="${char.image}" alt="${char.name}"
               onerror="this.src='https://dragonball-api.com/characters/goku_normal.webp'"/>
        </div>
        <div class="detail-info-col">
          <h1 class="detail-name">${char.name}</h1>
          <div class="detail-race-row">
            <span class="detail-race">${char.race || 'Unknown'}</span>
            ${affiliBadge}
          </div>

          <div class="stats-grid">
            <div class="stat-box">
              <div class="stat-label">Ki base</div>
              <div class="stat-value">${char.ki || '–'}</div>
            </div>
            <div class="stat-box">
              <div class="stat-label">Ki máximo</div>
              <div class="stat-value">${char.maxKi || '–'}</div>
            </div>
            <div class="stat-box">
              <div class="stat-label">Género</div>
              <div class="stat-value">${genderLabel(char.gender)}</div>
            </div>
            <div class="stat-box">
              <div class="stat-label">Afiliación</div>
              <div class="stat-value" style="font-size:0.82rem;color:var(--text)">${char.affiliation || '–'}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- DESCRIPTION -->
      <div class="detail-desc">
        <div class="section-label" style="margin-bottom:10px">&#128214; Descripción</div>
        ${char.description || 'Sin descripción disponible.'}
      </div>

      <!-- PLANET -->
      ${planetHtml}

      <!-- TRANSFORMATIONS -->
      ${transformsHtml}

    </div>`;
}

/* ── NAVIGATE TO PLANET ── */
function verPlaneta(planetId) {
  window.location.href = `planeta.html?id=${planetId}`;
}

/* ── HELPERS ── */
function buildBadge(affiliation) {
  if (!affiliation) return '';
  if (affiliation.toLowerCase().includes('z fighter')) return `<span class="badge badge-z">${affiliation}</span>`;
  if (affiliation.toLowerCase().includes('frieza') || affiliation.toLowerCase().includes('army')) return `<span class="badge badge-fri">${affiliation}</span>`;
  return `<span class="badge badge-other">${affiliation}</span>`;
}

function genderLabel(g) {
  if (!g) return '–';
  if (g === 'Male')    return '&#9794; Male';
  if (g === 'Female')  return '&#9792; Female';
  return g;
}
