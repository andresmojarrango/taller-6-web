/* ==========================================
   index.js  –  Dragon Ball Z Characters Page
   ========================================== */

const BASE = 'https://dragonball-api.com/api';
const LIMIT = 10;

const grid       = document.getElementById('grid');
const pagination = document.getElementById('pagination');
const searchInput= document.getElementById('searchInput');
const raceFilter = document.getElementById('raceFilter');
const btnClear   = document.getElementById('btnClear');

// State
let currentUrl  = `${BASE}/characters?limit=${LIMIT}`;
let filterMode  = false;   // true when using filter (no pagination)
let searchTimer = null;

/* ── FETCH & RENDER ── */
async function fetchCharacters(url) {
  grid.innerHTML = `<div class="state-msg" style="grid-column:1/-1"><div class="spinner"></div>Cargando personajes...</div>`;
  pagination.style.display = 'none';

  try {
    const res  = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    // Filter mode returns a plain array; paginated mode returns { items, meta, links }
    if (Array.isArray(data)) {
      renderCards(data);
      filterMode = true;
    } else {
      renderCards(data.items);
      renderPagination(data.meta, data.links);
      filterMode = false;
    }
  } catch (err) {
    grid.innerHTML = `<div class="state-msg" style="grid-column:1/-1">&#9888; Error al cargar: ${err.message}</div>`;
  }
}

/* ── RENDER CARDS ── */
function renderCards(characters) {
  if (!characters || characters.length === 0) {
    grid.innerHTML = `<div class="state-msg" style="grid-column:1/-1">&#128269; No se encontraron personajes.</div>`;
    return;
  }

  grid.innerHTML = '';
  characters.forEach((char, i) => {
    const card = document.createElement('div');
    card.className = 'char-card';
    card.style.animationDelay = `${i * 0.045}s`;
    card.innerHTML = `
      <div class="char-img-wrap">
        <img class="char-img" src="${char.image}" alt="${char.name}" loading="lazy"
             onerror="this.src='https://dragonball-api.com/characters/goku_normal.webp'"/>
      </div>
      <div class="char-info">
        <div class="char-name">${char.name}</div>
        <div class="char-stat-row">
          <span class="char-stat-label">Raza:</span>
          <span class="char-stat-value">${char.race || 'Unknown'}</span>
        </div>
        <div class="char-stat-row">
          <span class="char-stat-label">Género:</span>
          <span class="char-stat-value">${char.gender || '–'}</span>
        </div>
        <div class="char-stat-row">
          <span class="char-stat-label">Base Ki:</span>
          <span class="char-stat-value">${char.ki || '0'}</span>
        </div>
        <div class="char-stat-row">
          <span class="char-stat-label">Total Ki:</span>
          <span class="char-stat-value">${char.maxKi || '0'}</span>
        </div>
        <button class="btn-ver-detalle">Ver detalle</button>
      </div>`;
    card.querySelector('.btn-ver-detalle').addEventListener('click', (e) => {
      e.stopPropagation();
      goToDetail(char.id);
    });
    card.addEventListener('click', () => goToDetail(char.id));
    grid.appendChild(card);
  });
}

/* ── PAGINATION ── */
function renderPagination(meta, links) {
  if (!meta || meta.totalPages <= 1) { pagination.style.display = 'none'; return; }

  pagination.style.display = 'flex';
  pagination.innerHTML = `
    <button class="btn-page" id="btnFirst" ${!links.first || meta.currentPage === 1 ? 'disabled' : ''}>&#171; Primera</button>
    <button class="btn-page" id="btnPrev"  ${!links.previous ? 'disabled' : ''}>&#8249; Anterior</button>
    <span class="page-info">Página ${meta.currentPage} / ${meta.totalPages}</span>
    <button class="btn-page" id="btnNext"  ${!links.next ? 'disabled' : ''}>Siguiente &#8250;</button>
    <button class="btn-page" id="btnLast"  ${!links.last || meta.currentPage === meta.totalPages ? 'disabled' : ''}>Última &#187;</button>`;

  if (links.first    && meta.currentPage !== 1)              document.getElementById('btnFirst').onclick = () => loadPage(links.first);
  if (links.previous)                                        document.getElementById('btnPrev').onclick  = () => loadPage(links.previous);
  if (links.next)                                            document.getElementById('btnNext').onclick  = () => loadPage(links.next);
  if (links.last     && meta.currentPage !== meta.totalPages) document.getElementById('btnLast').onclick  = () => loadPage(links.last);
}

function loadPage(url) {
  currentUrl = url;
  fetchCharacters(url);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ── FILTERS ── */
function buildQuery() {
  const name = searchInput.value.trim();
  const race = raceFilter.value;

  if (!name && !race) return null; // no filters

  let url = `${BASE}/characters?`;
  const params = [];
  if (name) params.push(`name=${encodeURIComponent(name)}`);
  if (race) params.push(`race=${encodeURIComponent(race)}`);
  return url + params.join('&');
}

function applyFilters() {
  const query = buildQuery();
  if (query) {
    fetchCharacters(query);
  } else {
    fetchCharacters(`${BASE}/characters?limit=${LIMIT}`);
  }
}

searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(applyFilters, 400);
});

raceFilter.addEventListener('change', applyFilters);

btnClear.addEventListener('click', () => {
  searchInput.value = '';
  raceFilter.value  = '';
  fetchCharacters(`${BASE}/characters?limit=${LIMIT}`);
});

/* ── NAVIGATION ── */
function goToDetail(id) {
  window.location.href = `html/personaje.html?id=${id}`;
}

/* ── HELPERS ── */
function buildBadge(affiliation) {
  if (!affiliation) return '';
  if (affiliation.toLowerCase().includes('z fighter')) return `<span class="badge badge-z">${affiliation}</span>`;
  if (affiliation.toLowerCase().includes('frieza') || affiliation.toLowerCase().includes('army')) return `<span class="badge badge-fri">${affiliation}</span>`;
  return `<span class="badge badge-other">${affiliation}</span>`;
}



/* ── INIT ── */
fetchCharacters(`${BASE}/characters?limit=${LIMIT}`);
