const rowsHost = document.querySelector('#catalog-rows');
const searchInput = document.querySelector('#search');
const priceFilter = document.querySelector('#price-filter');
const stockFilter = document.querySelector('#stock-filter');
const successFilter = document.querySelector('#success-filter');
const sortSelect = document.querySelector('#sort-by');
const currencyCopButton = document.querySelector('#currency-cop');
const currencyUsdButton = document.querySelector('#currency-usd');
const directionButton = document.querySelector('#sort-direction');
const resultsCount = document.querySelector('#results-count');
const noResults = document.querySelector('#no-results');
const loadError = document.querySelector('#load-error');
const heroTotal = document.querySelector('#hero-total');
const metricTotal = document.querySelector('#metric-total');
const metricVisible = document.querySelector('#metric-visible');
const metricUnknown = document.querySelector('#metric-unknown');
const themeToggle = document.querySelector('#theme-toggle');

const COP_PER_A = 900;
const USD_PER_COP = 3500;
const MARGIN_COP = 3000;
let catalog = [];
let descending = false;
let currency = 'COP';

function normalize(value) {
  return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
}

function availabilityRank(label) {
  if (label === 'Más de 10.000') return 3;
  if (label === 'Más de 1.000') return 2;
  return 1;
}

function formatMoney(cop, currencyCode = currency) {
  const amount = currencyCode === 'USD' ? cop / USD_PER_COP : cop;
  return new Intl.NumberFormat(currencyCode === 'USD' ? 'en-US' : 'es-CO', {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: currencyCode === 'USD' ? 2 : 0,
    maximumFractionDigits: currencyCode === 'USD' ? 2 : 0
  }).format(amount);
}

function safeText(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function setTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeToggle.setAttribute('aria-label', isDark ? 'Activar modo claro' : 'Activar modo oscuro');
  themeToggle.querySelector('.theme-icon').textContent = isDark ? '☀' : '☾';
  themeToggle.querySelector('.theme-label').textContent = isDark ? 'MODO CLARO' : 'MODO OSCURO';
  try {
    localStorage.setItem('dixz-wa-theme', isDark ? 'dark' : 'light');
  } catch {
    // El selector sigue funcionando aunque el navegador bloquee el almacenamiento local.
  }
}

let savedTheme = 'light';
try {
  savedTheme = localStorage.getItem('dixz-wa-theme') || 'light';
} catch {
  // Se conserva el tema claro como alternativa.
}
setTheme(savedTheme);
themeToggle.addEventListener('click', () => {
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});

function makeRow(item, index) {
  const rate = item.successPercent;
  const rateMarkup = rate === null
    ? '<span class="unknown-rate">Sin dato visible</span>'
    : `<span class="rate-value">${rate}%</span><span class="rate-track" aria-hidden="true"><i style="width:${rate}%"></i></span>`;
  const stockClass = item.availabilityRank === 1 ? 'stock-low' : item.availabilityRank === 2 ? 'stock-mid' : '';
  const saleCop = item.priceA * COP_PER_A + MARGIN_COP;

  return `<tr>
    <td aria-label="Número de fila">${String(index + 1).padStart(3, '0')}</td>
    <td class="country-cell" data-label="País / opción"><span class="country-name">${safeText(item.option)}</span><span class="option-type">${safeText(item.modality)}</span></td>
    <td data-label="Tasa de éxito"><div class="rate-cell" aria-label="Tasa de éxito ${rate === null ? 'no visible' : `${rate}%`}">${rateMarkup}</div></td>
    <td data-label="Disponibilidad"><span class="stock-label ${stockClass}">${safeText(item.availability)}</span></td>
    <td class="price-cell" data-label="Precio final">
      <span class="price-a">${item.priceA} A</span>
      <strong class="price-sale">${formatMoney(saleCop)} <small class="currency-code">${currency}</small></strong>
      <span class="price-margin">Incluye ${formatMoney(MARGIN_COP, 'COP')} COP de margen</span>
    </td>
  </tr>`;
}

function currentRows() {
  const term = normalize(searchInput.value.trim());
  const maxPriceA = priceFilter.value === 'all' ? Infinity : Number(priceFilter.value);
  const minStock = stockFilter.value === 'all' ? null : Number(stockFilter.value);
  const minSuccess = successFilter.value === 'all' ? null : Number(successFilter.value);
  const field = sortSelect.value;

  return catalog.filter((item) => {
    if (term && !normalize(`${item.option} ${item.modality}`).includes(term)) return false;
    if (item.priceA > maxPriceA) return false;
    if (minStock !== null && item.availabilityRank !== minStock) return false;
    if (minSuccess !== null && (item.successPercent === null || item.successPercent < minSuccess)) return false;
    return true;
  }).sort((a, b) => {
    if (field === 'success' && (a.successPercent === null || b.successPercent === null)) {
      if (a.successPercent === null && b.successPercent !== null) return 1;
      if (a.successPercent !== null && b.successPercent === null) return -1;
      return a.sourceIndex - b.sourceIndex;
    }

    let comparison;
    if (field === 'name') comparison = a.option.localeCompare(b.option, 'es');
    else if (field === 'availability') comparison = a.availabilityRank - b.availabilityRank;
    else if (field === 'success') comparison = a.successPercent - b.successPercent;
    else comparison = a.priceA - b.priceA;
    if (comparison === 0) comparison = a.sourceIndex - b.sourceIndex;
    return descending ? -comparison : comparison;
  });
}

function render() {
  const filtered = currentRows();
  rowsHost.innerHTML = filtered.length
    ? filtered.map((item, index) => makeRow(item, index)).join('')
    : '<tr class="empty-row"><td colspan="5">No hay opciones con estos criterios.</td></tr>';
  noResults.hidden = filtered.length > 0;
  resultsCount.innerHTML = `<strong>${filtered.length}</strong> de <strong>${catalog.length}</strong> opciones`;
}

function setCurrency(nextCurrency) {
  currency = nextCurrency;
  currencyCopButton.setAttribute('aria-pressed', String(currency === 'COP'));
  currencyUsdButton.setAttribute('aria-pressed', String(currency === 'USD'));
  render();
}

for (const control of [searchInput, priceFilter, stockFilter, successFilter, sortSelect]) {
  control.addEventListener(control === searchInput ? 'input' : 'change', render);
}

currencyCopButton.addEventListener('click', () => setCurrency('COP'));
currencyUsdButton.addEventListener('click', () => setCurrency('USD'));

directionButton.addEventListener('click', () => {
  descending = !descending;
  directionButton.textContent = descending ? '↓' : '↑';
  directionButton.setAttribute('aria-label', descending ? 'Orden descendente' : 'Orden ascendente');
  directionButton.title = descending ? 'Orden descendente' : 'Orden ascendente';
  render();
});

document.querySelector('#reset').addEventListener('click', () => {
  searchInput.value = '';
  priceFilter.value = 'all';
  stockFilter.value = 'all';
  successFilter.value = 'all';
  sortSelect.value = 'price';
  descending = false;
  directionButton.textContent = '↑';
  directionButton.setAttribute('aria-label', 'Orden ascendente');
  directionButton.title = 'Orden ascendente';
  render();
  searchInput.focus();
});

document.addEventListener('keydown', (event) => {
  if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === 'Escape' && document.activeElement === searchInput) {
    searchInput.value = '';
    render();
  }
});

try {
  const response = await fetch('./data/catalog.json');
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  catalog = data.map((row, index) => ({
    ...row,
    availabilityRank: availabilityRank(row.availability),
    sourceIndex: index
  }));
  heroTotal.textContent = catalog.length;
  metricTotal.textContent = catalog.length;
  metricVisible.textContent = catalog.filter((item) => item.successPercent !== null).length;
  metricUnknown.textContent = catalog.filter((item) => item.successPercent === null).length;
  render();
} catch (error) {
  console.error('No se pudo cargar el catálogo:', error);
  rowsHost.innerHTML = '<tr class="empty-row"><td colspan="5">No se pudieron cargar los registros.</td></tr>';
  resultsCount.textContent = 'Catálogo no disponible';
  loadError.hidden = false;
}
