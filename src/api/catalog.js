import { throughDataGateway } from './dataGateway.js';
const configuredBase = window.IdelConfig?.apiBaseUrl || import.meta.env?.VITE_API_BASE_URL;
if (!configuredBase) throw new Error('Укажите VITE_API_BASE_URL в .env');
export const apiBase = new URL(configuredBase.replace(/\/$/, '') + '/', location.href);
let activeComplexId = '';
export function setActiveComplexId(id) {
  if (id !== '' && !/^[1-9]\d*$/.test(String(id))) throw new Error('Неверный ID жилого комплекса.');
  activeComplexId = String(id);
}
export function getActiveComplexId() { return activeComplexId; }
function scopedPath(path) {
  if (window.IdelConfig?.scopeRequestsByComplex === false) {
    const url = new URL(path, 'https://idel.invalid/');
    if (url.pathname !== '/presentation/gallery') url.searchParams.delete('residentialComplex');
    return url.pathname.slice(1) + (url.search ? url.search : '');
  }
  if (!activeComplexId) return path;
  const url = new URL(path, 'https://idel.invalid/');
  const supported = new Set(['/presentation/chapters', '/presentation/objects', '/presentation/gallery', '/sections', '/properties', '/properties/filters']);
  if (!supported.has(url.pathname)) return path;
  if (url.pathname !== '/presentation/gallery' || !url.searchParams.has('residentialComplex')) url.searchParams.set('residentialComplex', activeComplexId);
  return url.pathname.slice(1) + '?' + url.searchParams.toString();
}

export async function catalogRequest(path, { signal, token, method = 'GET', body, expectedStatus } = {}) {
  return throughDataGateway(scopedPath(path), { signal, token, method, body, expectedStatus }, catalogRequestDirect);
}

export async function catalogRequestDirect(path, { signal, token, method = 'GET', body, cache, expectedStatus } = {}) {
  if (token && apiBase.protocol !== 'https:' && !(apiBase.protocol === 'http:' && window.IdelConfig?.allowHttpSession === true)) throw new Error('Authenticated API requires HTTPS');
  const response = await fetch(new URL(path, apiBase), {
    signal, method, cache, credentials: 'omit', headers: { Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (expectedStatus && response.ok && response.status !== expectedStatus) throw new Error(`Unexpected HTTP status: ${response.status}`);
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || `Ошибка загрузки (${response.status})`);
  return data;
}

export function mediaUrl(value, screenshot = false) {
  if (typeof value !== 'string' || !value.trim()) return null;
  if (screenshot && /^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(value)) return value;
  try {
    const url = new URL(value, apiBase);
    return ['http:', 'https:'].includes(url.protocol) || (screenshot && location.protocol === 'file:' && url.protocol === 'file:') ? url.href : null;
  } catch { return null; }
}

export const emptyApartmentFilters = () => ({ section: null, rooms: [], features: [], floorFrom: null, floorTo: null, areaFrom: null, areaTo: null, priceFrom: null, priceTo: null, number: '' });
export const emptyPropertyFilters = type => type === 'apartment' ? emptyApartmentFilters() : ({ features: [], areaFrom: null, areaTo: null, priceFrom: null, priceTo: null, ...(type === 'parking' ? { size: null } : {}) });
export function propertyQuery(filters, page = 1, type = 'apartment') {
  const query = new URLSearchParams({ type, limit: '100', page: String(page) });
  // The apartment list is a sales list: reserved and sold units must not enter it.
  query.append('status[]', 'available');
  for (const [key, value] of Object.entries(filters)) {
    if (Array.isArray(value)) value.forEach(item => query.append(`${key}[]`, String(item)));
    else if (value !== null && value !== '') query.set(key, String(value));
  }
  return query.toString();
}

export async function loadProperties(filters, signal, request = catalogRequest, type = 'apartment') {
  const result = [];
  for (let page = 1; ; page++) {
    const data = await request(`properties?${propertyQuery(filters, page, type)}`, { signal });
    if (!Array.isArray(data.items) || !data.meta || typeof data.meta.hasNext !== 'boolean') throw new Error('Неверный ответ каталога');
    result.push(...data.items);
    if (!data.meta.hasNext) return result;
    if (!data.items.length || page >= data.meta.totalPages) throw new Error('Неверная пагинация каталога');
  }
}

export async function loadFacadeCatalog(signal, request = catalogRequest) {
  const result = [];
  for (let page = 1; ; page++) {
    const query = new URLSearchParams({ type: 'apartment', limit: '100', page: String(page) });
    for (const status of ['available', 'reserved', 'sold']) query.append('status[]', status);
    const data = await request(`properties?${query}`, { signal });
    if (!Array.isArray(data.items) || !data.meta || typeof data.meta.hasNext !== 'boolean') throw new Error('Неверный ответ каталога');
    result.push(...data.items);
    if (!data.meta.hasNext) return result;
    if (!data.items.length || page >= data.meta.totalPages) throw new Error('Неверная пагинация каталога');
  }
}

export const numberText = value => typeof value === 'number' && Number.isFinite(value) ? new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(value) : '—';
export const priceText = value => typeof value === 'number' ? `${numberText(value)} ₽` : 'Цена уточняется';
export const apartmentTitle = item => `${item.apartment?.isStudio || item.apartment?.rooms === 0 ? 'Студия' : item.apartment?.rooms ? `${item.apartment.rooms}-комнатная` : 'Квартира'}, ${numberText(item.area)} м²`;
