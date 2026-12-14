import { reactive, ref, onUnmounted } from 'vue';
import { send, sendEnvironmentCommand } from '../bridge.js';
import { apiBase, catalogRequest, emptyApartmentFilters, emptyPropertyFilters, loadFacadeCatalog, loadProperties, mediaUrl } from '../api/catalog.js';

const copy = value => JSON.parse(JSON.stringify(value));
const validId = value => Number.isSafeInteger(value) && value > 0 && value <= 4294967295;

export function useApartments({ facadeOwner = false } = {}) {
  const state = reactive({ active: false, propertyType: 'apartment', mode: 'facade', floorView: null, filters: emptyApartmentFilters(), items: [], metadata: null, loading: false, error: '', selectedId: null, selected: null, selectionLoading: false, selectionError: '', detailsOpen: false, screenshot: null, screenshots: [], capturePending: false, captureError: '', screenshotDeleteBusyId: null, screenshotDeleteError: '', favorites: [], favoriteItems: [], favoriteError: '', favoriteBusy: false, materialsStatus: null, revision: 0 });
  const hasSession = ref(false);
  let sessionToken = '', profileSession = false, materialsController, listController, metadataController, detailController, captureTimer, captureSequence = 0, pendingCapture = null, readyRevision = null, resultsRevision = null, notifyResults = false;
  let metadataPromise = null;
  let facadeController, facadeGeneration = 0, facadeCatalogPromise = null;

  function sectionPointId(sectionId) {
    const option = state.metadata?.options?.section?.find(item => item.value === sectionId);
    const viewpointId = typeof option?.facadeViewpointId === 'string' ? option.facadeViewpointId.trim() : '';
    return /^[A-Za-z0-9_-]+$/.test(viewpointId) ? viewpointId : null;
  }

  function sectionCoordinates(sectionId) {
    const pointId = sectionPointId(sectionId);
    const match = pointId && /^.+_K(\d+)_S(\d+)$/i.exec(pointId);
    if (!match) return null;
    const corpus = Number(match[1]);
    const section = Number(match[2]);
    return Number.isSafeInteger(corpus) && corpus > 0 && Number.isSafeInteger(section) && section > 0
      ? { corpus, section }
      : null;
  }

  function startFacade() {
    facadeController?.abort();
    facadeController = new AbortController();
    const generation = ++facadeGeneration;
    facadeCatalogPromise = loadFacadeCatalog(facadeController.signal).then(items => {
      if (generation !== facadeGeneration || !state.active || state.propertyType !== 'apartment') return null;
      const entries = items.filter(item => typeof item.sceneObjectKey === 'string' && item.sceneObjectKey.trim() && (item.apartment?.isStudio === true || Number.isInteger(item.apartment?.rooms)))
        .map(item => ({ flatId: item.sceneObjectKey, rooms: item.apartment.isStudio ? 0 : item.apartment.rooms, status: item.status, ...(typeof item.area === 'number' ? { area: item.area } : {}) }));
      sendEnvironmentCommand({ cmd: 'clearFlatInfo' });
      sendEnvironmentCommand({ cmd: 'flatInfoBatch', items: entries });
      sendEnvironmentCommand({ cmd: 'flatInfoComplete' });
      if (entries.length !== items.length) console.warn('YesConnector: квартиры без ключа сцены или комнатности не переданы:', items.length - entries.length);
      return items;
    }).catch(error => { if (error.name !== 'AbortError') console.warn('YesConnector: не удалось загрузить каталог фасада', error); return null; });
    sendEnvironmentCommand({ cmd: 'pickActive', on: true });
    sendEnvironmentCommand({ cmd: 'pick', view: 'facade' });
  }
  async function publishFacade(items, revision) {
    const catalog = await facadeCatalogPromise;
    if (!catalog || revision !== state.revision || !state.active || state.propertyType !== 'apartment') return;
    const keys = items.map(item => item.sceneObjectKey).filter(key => typeof key === 'string' && key.trim());
    sendEnvironmentCommand({ cmd: 'flatFilter', ids: keys });
    const counts = new Map();
    const sectionKey = item => {
      const match = /^.+_K(\d+)_L-?\d+_S(\d+)_F\d+$/i.exec(item.sceneObjectKey || '');
      return match && Number(match[1]) > 0 && Number(match[2]) > 0 ? `${Number(match[1])}:${Number(match[2])}` : null;
    };
    for (const item of catalog) { const key = sectionKey(item); if (key) counts.set(key, 0); }
    for (const option of state.metadata?.options?.section || []) {
      const match = /^.+_K(\d+)_S(\d+)$/i.exec((option.facadeViewpointId || '').trim());
      if (match && Number(match[1]) > 0 && Number(match[2]) > 0) { const key = `${Number(match[1])}:${Number(match[2])}`; if (!counts.has(key)) counts.set(key, 0); }
    }
    for (const item of items) { const key = sectionKey(item); if (key && counts.has(key)) counts.set(key, counts.get(key) + 1); }
    if (counts.size) sendEnvironmentCommand({ cmd: 'sectionCounts', items: [...counts].map(([key, count]) => { const [corpus, section] = key.split(':').map(Number); return { corpus, section, count }; }) });
    if (keys.length !== items.length) console.warn('YesConnector: результаты без ключа сцены не переданы:', items.length - keys.length);
  }

  let screenshotDeleteController;
  const removedScreenshotIds = new Set();
  let favoriteQueue = Promise.resolve(), favoritePending = 0;

  const snapshot = () => ({ propertyType: state.propertyType, mode: state.mode, floorView: state.floorView, filters: copy(state.filters), selectedId: state.selectedId, detailsOpen: state.detailsOpen, revision: state.revision });
  const sceneItems = () => state.items.map(item => ({
    id: item.id,
    sceneObjectKey: item.sceneObjectKey || null,
    rooms: item.apartment?.rooms ?? null,
    status: item.status,
    floor: item.floor,
    sectionId: item.section?.id ?? null,
    // Unreal receives the same media that came from the catalog, including all gallery images.
    image: mediaUrl(item.image),
    gallery: Array.isArray(item.gallery) ? item.gallery.map(mediaUrl).filter(Boolean) : [],
    planImage: mediaUrl(item.apartment?.planImage),
  }));
  function highlightIfReady() {
    if (state.active && state.propertyType === 'apartment' && notifyResults && readyRevision === state.revision && resultsRevision === state.revision) {
      if (!facadeOwner) send('scene.apartments.highlight', { revision: state.revision, items: sceneItems(), selectedId: state.selectedId });
      notifyResults = false;
    }
  }
  function sceneReady({ revision } = {}) {
    if (!state.active || revision !== state.revision) return false;
    readyRevision = revision; highlightIfReady(); return true;
  }
  function clearCapture() {
    clearTimeout(captureTimer); pendingCapture = null;
    state.capturePending = false; state.captureError = ''; state.screenshot = null;
  }
  function clearSelection(notify = false) {
    detailController?.abort(); state.selectedId = null; state.selected = null; state.selectionError = ''; state.selectionLoading = false; state.detailsOpen = false; state.favoriteError = ''; clearCapture();
    if (notify) send('scene.apartments.select', { id: null, sceneObjectKey: null });
  }
  function loadMetadata() {
    metadataController?.abort(); metadataController = new AbortController();
    const signal = metadataController.signal;
    const query = new URLSearchParams({ type: state.propertyType });
    query.append('status[]', 'available');
    const request = catalogRequest(`properties/filters?${query}`, { signal }).then(data => {
      if (!data.options || !data.bounds) throw new Error('Неверный ответ фильтров');
      if (!signal.aborted) state.metadata = data;
    });
    metadataPromise = request.catch(() => {});
    return request;
  }
  async function refresh(notify = true) {
    listController?.abort(); listController = new AbortController();
    const revision = ++state.revision;
    state.loading = true; state.error = ''; state.items = []; resultsRevision = null; notifyResults = notify; readyRevision = null;
    if (metadataPromise) await metadataPromise;
    if (revision !== state.revision || !state.active) return;
    const section = state.metadata?.options?.section?.find(item => item.value === state.filters.section);
    const facadeViewpointId = typeof section?.facadeViewpointId === 'string' ? section.facadeViewpointId.trim() : '';
    if (notify && state.propertyType === 'apartment' && !(facadeOwner && state.filters.section !== null)) send('scene.apartments.query', { ...snapshot(), context: facadeViewpointId ? { facadeViewpointId, viewName: 'Overview' } : {} });
    try {
      const items = await loadProperties(copy(state.filters), listController.signal, catalogRequest, state.propertyType);
      if (revision !== state.revision || !state.active) return;
      // Keep this guard even if an upstream cache or API ignores the status query.
      state.items = items.filter(item => item?.status === 'available'); resultsRevision = revision;
      if (state.mode === 'floors' && state.filters.section) {
        const available = [...new Set(items.map(item => item.floor).filter(Number.isInteger))].sort((a,b) => b-a);
        if (!available.includes(state.floorView)) state.floorView = available[0] ?? null;
      }
      if (state.selectedId && !items.some(item => item.id === state.selectedId)) clearSelection(notify);
      if (notify && !facadeOwner && state.propertyType === 'apartment') send('scene.apartments.results', { revision, items: sceneItems() });
      if (facadeOwner && state.propertyType === 'apartment' && facadeCatalogPromise) void publishFacade(state.items.slice(), revision);
      if (notify && state.mode === 'floors' && state.floorView !== null) announceFloor();
      highlightIfReady();
    } catch (error) {
      if (error.name !== 'AbortError' && revision === state.revision && state.active) state.error = 'Не удалось загрузить объекты. Попробуйте ещё раз.';
    } finally { if (revision === state.revision) state.loading = false; }
  }
  async function open(notify = true) {
    if (state.active) return;
    state.active = true; state.propertyType = 'apartment'; state.mode = 'facade'; state.floorView = null; state.filters = emptyApartmentFilters(); clearSelection();
    if (facadeOwner) {
      sendEnvironmentCommand({ cmd: 'home', instant: false });
      startFacade();
    }
    if (notify) send('ui.apartments', { mode: 'facade', filters: copy(state.filters) });
    state.metadata = null;
    const metadata = loadMetadata().catch(error => { if (error.name !== 'AbortError' && state.active) state.error = 'Не удалось загрузить фильтры. Попробуйте ещё раз.'; });
    await Promise.all([metadata, refresh(notify)]);
  }
  function close(notify = true) {
    if (!state.active) return;
    state.active = false; state.revision++; listController?.abort(); metadataController?.abort(); clearSelection(); state.loading = false;
    if (facadeOwner) { ++facadeGeneration; facadeController?.abort(); facadeCatalogPromise = null; sendEnvironmentCommand({ cmd: 'pickActive', on: false }); sendEnvironmentCommand({ cmd: 'clearFlatFilter' }); sendEnvironmentCommand({ cmd: 'clearSectionCounts' }); }
    if (notify) send('ui.apartments.close');
  }
  async function setPropertyType(type, notify = true, { keepList = false } = {}) {
    if (!state.active || !['apartment', 'parking', 'storage'].includes(type) || type === state.propertyType) return;
    listController?.abort(); metadataController?.abort(); state.revision++;
    clearSelection(notify && state.propertyType === 'apartment');
    state.propertyType = type; state.filters = emptyPropertyFilters(type); state.metadata = null; state.floorView = null;
    if (facadeOwner) {
      if (type === 'apartment') startFacade();
      else { ++facadeGeneration; facadeController?.abort(); facadeCatalogPromise = null; sendEnvironmentCommand({ cmd: 'pickActive', on: false }); sendEnvironmentCommand({ cmd: 'clearFlatFilter' }); sendEnvironmentCommand({ cmd: 'clearSectionCounts' }); }
    }
    state.mode = type === 'apartment' && !keepList ? 'facade' : 'list';
    if (notify) { send('ui.catalog.type', { type, mode: state.mode }); send('scene.apartments.mode', { mode: state.mode }); }
    const metadata = loadMetadata().catch(error => { if (error.name !== 'AbortError' && state.active) state.error = 'Не удалось загрузить фильтры. Попробуйте ещё раз.'; });
    await Promise.all([metadata, refresh(notify)]);
  }
  function normalizeFilters(patch) {
    const next = copy(state.filters);
    for (const key of ['section']) if (patch[key] === null || validId(patch[key])) next[key] = patch[key];
    for (const key of ['rooms', 'features']) if (Array.isArray(patch[key])) next[key] = [...new Set(patch[key])].filter(value => key === 'rooms' ? Number.isInteger(value) && value >= 0 && value <= 100 : validId(value)).slice(0, 20);
    for (const key of ['floor', 'area', 'price']) {
      for (const side of ['From', 'To']) {
        const value = patch[key + side];
        if (value === null || (typeof value === 'number' && Number.isFinite(value) && (key === 'floor' ? Number.isInteger(value) && value >= -100 && value <= 1000 : value >= 0))) next[key + side] = key === 'floor' || value === null ? value : Number(value.toFixed(2));
      }
      if (next[key + 'From'] !== null && next[key + 'To'] !== null && next[key + 'From'] > next[key + 'To']) return null;
    }
    if (typeof patch.number === 'string') next.number = patch.number.trim().slice(0, 64);
    if (state.propertyType === 'parking' && (patch.size === null || ['S', 'M', 'L'].includes(patch.size))) next.size = patch.size;
    return next;
  }
  async function setFilters(patch, notify = true) {
    if (!patch || typeof patch !== 'object') return;
    const next = normalizeFilters(patch);
    if (!next || JSON.stringify(next) === JSON.stringify(state.filters)) return;
    if (notify && facadeOwner && state.propertyType === 'apartment' && state.mode === 'facade' && next.section !== state.filters.section && next.section !== null) {
      const pointId = sectionPointId(next.section);
      if (pointId) sendEnvironmentCommand({ cmd: 'sectionView', pointId });
      else console.warn('YesConnector: не удалось определить PointID секции:', next.section);
    }
    if (next.section !== state.filters.section) state.floorView = null;
    state.filters = next; clearSelection(notify && state.propertyType === 'apartment'); await refresh(notify);
  }
  async function setMode(mode, notify = true) {
    if (!['facade', 'floors', 'list'].includes(mode) || mode === state.mode) return;
    state.mode = mode;
    if (mode !== 'floors') state.floorView = null;
    if (notify) send('scene.apartments.mode', { mode });
    if (notify && state.propertyType === 'apartment' && ['facade', 'floors'].includes(mode)) {
      state.filters = emptyApartmentFilters();
      clearSelection(true);
      if (facadeOwner) {
        sendEnvironmentCommand({ cmd: 'pickActive', on: true });
        sendEnvironmentCommand({ cmd: 'pick', view: mode === 'floors' ? 'top' : 'facade' });
      }
      await refresh(true);
      return;
    }
    if (mode === 'floors' && state.filters.section) {
      const available = [...new Set(state.items.map(item => item.floor).filter(Number.isInteger))].sort((a,b) => b-a);
      if (!available.includes(state.floorView)) state.floorView = available[0] ?? null;
      if (notify && state.floorView !== null) announceFloor();
    }
  }
  function closeList() {
    if (state.propertyType !== 'apartment') return setPropertyType('apartment');
    if (state.selectedId !== null || state.selected || state.selectionLoading) clearSelection(true);
    setMode('facade');
  }
  function announceFloor() {
    if (facadeOwner && state.propertyType === 'apartment') {
      const location = sectionCoordinates(state.filters.section);
      if (!location) {
        console.warn('YesConnector: не удалось определить корпус и секцию из facadeViewpointId:', state.filters.section);
        return;
      }
      sendEnvironmentCommand({ cmd: 'floor', ...location, floor: state.floorView });
      return;
    }
    const items = sceneItems().filter(item => item.floor === state.floorView && (!state.filters.section || item.sectionId === state.filters.section));
    send('scene.apartments.floor', { revision: state.revision, sectionId: state.filters.section, floor: state.floorView, items });
  }
  function setFloor(floor, notify = true) {
    if (!state.active || state.mode !== 'floors' || !state.filters.section || !Number.isInteger(floor) || !state.items.some(item => item.floor === floor && item.section?.id === state.filters.section)) return false;
    state.floorView = floor;
    if (notify) announceFloor();
    return true;
  }
  function clearFloor() { state.floorView = null; }
  async function select({ id, sceneObjectKey } = {}, notify = false) {
    if (!state.active) return false;
    if (id === null) { clearSelection(notify); return true; }
    if (!validId(id) && typeof sceneObjectKey === 'string') id = state.items.find(item => item.sceneObjectKey === sceneObjectKey)?.id;
    if (!validId(id)) return false;
    clearSelection(); state.selectedId = id; state.selectionLoading = true;
    detailController = new AbortController(); const controller = detailController;
    try {
      const { item } = await catalogRequest(`properties/apartment/${id}`, { signal: controller.signal });
      if (controller.signal.aborted || !state.active || state.selectedId !== id) return false;
      if (item?.id !== id || item.type !== 'apartment') throw new Error('Неверная квартира');
      state.selected = item;
      if (notify) send('scene.apartments.select', { id, sceneObjectKey: item.sceneObjectKey || null });
      return true;
    } catch (error) {
      if (error.name !== 'AbortError' && state.selectedId === id) state.selectionError = 'Квартира недоступна или не удалось загрузить данные.';
      return false;
    } finally { if (detailController === controller) state.selectionLoading = false; }
  }
  async function details() {
    if (!state.selectedId) return;
    state.detailsOpen = true;
    // Refresh the same API resource without discarding screenshot or selection.
    const id = state.selectedId; detailController?.abort(); detailController = new AbortController(); const controller = detailController;
    state.selectionLoading = true; state.selectionError = '';
    send('ui.apartment.details', { id });
    try {
      const { item } = await catalogRequest(`properties/apartment/${id}`, { signal: controller.signal });
      if (!controller.signal.aborted && state.active && state.selectedId === id) {
        if (item?.id !== id || item.type !== 'apartment') throw new Error('Неверная квартира');
        state.selected = item;
      }
    } catch (error) { if (error.name !== 'AbortError' && state.selectedId === id) state.selectionError = 'Не удалось обновить карточку квартиры.'; }
    finally { if (detailController === controller) state.selectionLoading = false; }
  }
  function closeDetails() { state.detailsOpen = false; send('ui.apartment.details.close', { id: state.selectedId }); }
  function beginCapture({ captureId } = {}) {
    // Screenshots belong only to an authenticated client session.
    if (!profileSession || !sessionToken) return false;
    if (typeof captureId !== 'string' || !captureId || captureId.length > 128) return false;
    clearCapture();
    pendingCapture = { captureId, propertyId: state.selectedId }; state.capturePending = true;
    captureTimer = setTimeout(() => { pendingCapture = null; state.capturePending = false; state.captureError = 'Снимок не получен. Попробуйте ещё раз.'; }, 20000);
    return true;
  }
  function capture() {
    const captureId = `capture-${Date.now()}-${++captureSequence}`;
    if (!beginCapture({ captureId })) return false;
    send('scene.screenshot', { captureId, propertyId: state.selectedId });
    return captureId;
  }
  function setScreenshot({ captureId, url, error } = {}) {
    if (!pendingCapture || captureId !== pendingCapture.captureId || state.selectedId !== pendingCapture.propertyId) return false;
    const source = mediaUrl(url, true);
    if (!source && !error) return false;
    clearTimeout(captureTimer); state.capturePending = false; pendingCapture = null;
    if (error) state.captureError = 'Не удалось создать снимок.';
    else {
      const saved = { id: captureId, url: source, propertyId: state.selectedId, createdAt: new Date().toISOString() };
      state.screenshot = saved;
      state.screenshots.unshift(saved);
    }
    return true;
  }
  function applyScreenshotUpload({ id, captureId, url } = {}) {
    if (!profileSession || !sessionToken || !validId(id) || removedScreenshotIds.has(id) || !/^[a-zA-Z0-9_-]{1,128}$/.test(captureId || '')) return false;
    const source = mediaUrl(url, true);
    if (!source) return false;
    const uploaded = new URL(source);
    if (uploaded.origin !== apiBase.origin || !uploaded.pathname.startsWith('/upload/')) return false;
    const existing = state.screenshots.find(shot => shot.id === captureId || shot.serverId === id);
    const capture = pendingCapture?.captureId === captureId ? pendingCapture : null;
    const saved = { id: existing?.id || captureId, serverId: id, url: source,
      propertyId: existing?.propertyId ?? capture?.propertyId ?? null, createdAt: existing?.createdAt || new Date().toISOString() };
    if (capture) {
      clearTimeout(captureTimer);
      state.capturePending = false;
      pendingCapture = null;
      state.screenshot = saved;
    } else if (state.screenshot?.id === saved.id) state.screenshot = saved;
    state.screenshots = [saved, ...state.screenshots.filter(shot => shot.id !== saved.id && shot.serverId !== id)];
    return true;
  }
  async function loadScreenshot({ captureId, url } = {}) {
    const source = mediaUrl(url, true);
    if (!source || !pendingCapture || captureId !== pendingCapture.captureId) return false;
    while (pendingCapture?.captureId === captureId && state.capturePending) {
      const loaded = await new Promise(resolve => {
        const image = new Image();
        const finish = success => {
          clearTimeout(timeout);
          image.onload = image.onerror = null;
          resolve(success);
        };
        const timeout = setTimeout(() => finish(false), 1000);
        image.onload = () => finish(image.naturalWidth > 0 && image.naturalHeight > 0);
        image.onerror = () => finish(false);
        image.src = source;
      });
      if (loaded) return setScreenshot({ captureId, url: source });
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    return false;
  }
  function removeScreenshot(id) { state.screenshots = state.screenshots.filter(item => item.id !== id); if (state.screenshot?.id === id) state.screenshot = null; }
  async function requestScreenshotRemoval({ id, serverId } = {}) {
    if (serverId == null) {
      const shot = state.screenshots.find(item => item.id === id && !item.serverId);
      if (!shot) return false;
      removeScreenshot(shot.id);
      return true;
    }
    if (!profileSession || !sessionToken || state.materialsStatus !== 'ready' ||
        !validId(serverId) || serverId > 2147483647 || screenshotDeleteController ||
        !state.screenshots.some(shot => shot.serverId === serverId)) return false;

    const controller = new AbortController();
    screenshotDeleteController = controller;
    state.screenshotDeleteBusyId = serverId;
    state.screenshotDeleteError = '';
    try {
      await catalogRequest(`client/screenshots/${serverId}`, {
        token: sessionToken, method: 'DELETE', signal: controller.signal, expectedStatus: 204,
      });
      if (controller.signal.aborted) return false;
      removedScreenshotIds.add(serverId);
      state.screenshots = state.screenshots.filter(shot => shot.serverId !== serverId);
      if (state.screenshot?.serverId === serverId) state.screenshot = null;
      return true;
    } catch {
      if (!controller.signal.aborted) state.screenshotDeleteError = 'Не удалось удалить снимок. Попробуйте ещё раз.';
      return false;
    } finally {
      if (screenshotDeleteController === controller) {
        screenshotDeleteController = null;
        state.screenshotDeleteBusyId = null;
      }
    }
  }
  const getMaterials = () => ({
    favorites: copy(state.favoriteItems), screenshots: copy(state.screenshots),
    ...(state.materialsStatus ? { status: state.materialsStatus, favoriteBusy: state.favoriteBusy, favoriteError: state.favoriteError,
      screenshotDeleteBusyId: state.screenshotDeleteBusyId, screenshotDeleteError: state.screenshotDeleteError } : {}),
  });
  function setMaterials(materials = {}, fromProfile = false) {
    if (!materials || typeof materials !== 'object') return false;
    const status = ['loading', 'ready', 'error'].includes(materials.status) ? materials.status : null;
    if (state.materialsStatus && !status || profileSession && !fromProfile && state.materialsStatus !== 'ready') return false;
    const acceptsFavorites = !profileSession || fromProfile;
    if (status && acceptsFavorites) {
      state.materialsStatus = status;
      if (!profileSession) {
        state.favoriteBusy = materials.favoriteBusy === true;
        state.favoriteError = typeof materials.favoriteError === 'string' ? materials.favoriteError : '';
        state.screenshotDeleteBusyId = validId(materials.screenshotDeleteBusyId) ? materials.screenshotDeleteBusyId : null;
        state.screenshotDeleteError = typeof materials.screenshotDeleteError === 'string' ? materials.screenshotDeleteError : '';
      }
    }
    if (acceptsFavorites && Array.isArray(materials.favorites)) {
      state.favoriteItems = materials.favorites.filter(item => item && ['apartment', 'parking', 'storage'].includes(item.type) && validId(item.id)).slice(0, 500).map(copy);
      state.favorites = state.favoriteItems.filter(item => item.type === 'apartment').map(item => item.id);
    }
    if (Array.isArray(materials.screenshots)) {
      state.screenshots = materials.screenshots.flatMap(item => {
        if (!item) return [];
        const serverId = validId(item.serverId) ? item.serverId : validId(item.id) ? item.id : null;
        const id = typeof item.id === 'string' ? item.id : serverId ? `server-${serverId}` : null;
        const url = mediaUrl(item.url, true);
        if (!id || id.length > 128 || !url || removedScreenshotIds.has(serverId)) return [];
        return [{ id, url, ...(serverId ? { serverId } : {}), propertyId: validId(item.propertyId) ? item.propertyId : null,
          createdAt: typeof item.createdAt === 'string' && Number.isFinite(Date.parse(item.createdAt)) ? item.createdAt : null }];
      });
    }
    return true;
  }
  async function reloadMaterials() {
    if (!profileSession || !sessionToken) return false;
    materialsController?.abort();
    const controller = new AbortController();
    materialsController = controller;
    state.materialsStatus = 'loading';
    try {
      const data = await catalogRequest('client/materials', { token: sessionToken, signal: controller.signal });
      if (controller.signal.aborted) return false;
      if (!Array.isArray(data?.favorites) || !Array.isArray(data?.screenshots)) throw new Error('Invalid client materials');
      setMaterials({ ...data, status: 'ready' }, true);
      return true;
    } catch {
      if (!controller.signal.aborted) state.materialsStatus = 'error';
      return false;
    } finally {
      if (materialsController === controller) materialsController = null;
    }
  }
  async function setSessionToken(token, { profile = false } = {}) {
    materialsController?.abort();
    sessionToken = typeof token === 'string' ? token : ''; hasSession.value = !!sessionToken;
    profileSession = profile && !!sessionToken;
    if (profileSession) return reloadMaterials();
    state.materialsStatus = null;
    if (!sessionToken) return;
    const currentToken = sessionToken;
    try {
      const data = await catalogRequest('favorites?limit=100', { token: currentToken });
      if (currentToken === sessionToken && !profileSession) {
        state.favoriteItems = Array.isArray(data.items) ? data.items : [];
        state.favorites = state.favoriteItems.filter(item => item.type === 'apartment').map(item => item.id);
      }
    } catch { if (currentToken === sessionToken) state.favoriteError = 'Не удалось загрузить избранное.'; }
  }
  function changeProfileFavorite({ type, id, present } = {}) {
    if (!profileSession || !sessionToken || state.materialsStatus !== 'ready' ||
        !['apartment', 'parking', 'storage'].includes(type) || !validId(id) || typeof present !== 'boolean') return false;

    const token = sessionToken;
    state.favoriteBusy = true;
    state.favoriteError = '';
    favoritePending++;
    favoriteQueue = favoriteQueue.then(async () => {
      if (token !== sessionToken || !profileSession) return false;
      const isTarget = item => item.type === type && item.id === id;
      try {
        let item = state.favoriteItems.find(isTarget) || state.items.find(isTarget) ||
          (state.selected && isTarget(state.selected) ? state.selected : null);
        if (present && !item) {
          const result = await catalogRequest(`properties/${type}/${id}`, { token });
          item = result?.item;
          if (!item || !isTarget(item)) throw new Error('Invalid catalog item');
        }
        if (token !== sessionToken) return false;
        await catalogRequest(`client/favorites/${type}/${id}`, { token, method: present ? 'PUT' : 'DELETE' });
        if (token !== sessionToken) return false;
        state.favoriteItems = present
          ? (state.favoriteItems.some(isTarget) ? state.favoriteItems : [...state.favoriteItems, item])
          : state.favoriteItems.filter(item => !isTarget(item));
        state.favorites = state.favoriteItems.filter(item => item.type === 'apartment').map(item => item.id);
        return true;
      } catch {
        if (token === sessionToken) state.favoriteError = 'Не удалось изменить избранное. Попробуйте ещё раз.';
        return false;
      }
    }).finally(() => {
      if (token === sessionToken) state.favoriteBusy = --favoritePending > 0;
    });
    return favoriteQueue;
  }
  async function toggleFavorite(propertyOrId = state.selected?.id) {
    const type = typeof propertyOrId === 'object' && propertyOrId ? propertyOrId.type : 'apartment';
    const propertyId = typeof propertyOrId === 'object' && propertyOrId ? propertyOrId.id : propertyOrId;
    if (!['apartment', 'parking', 'storage'].includes(type) || !validId(propertyId) || state.favoriteBusy || ['loading', 'error'].includes(state.materialsStatus)) return;
    const property = state.items.find(item => item.type === type && item.id === propertyId) || state.favoriteItems.find(item => item.type === type && item.id === propertyId) || (state.selected?.type === type && state.selected.id === propertyId ? state.selected : null);
    if (!property) return;
    const id = propertyId, token = sessionToken, exists = state.favoriteItems.some(item => item.type === type && item.id === id);
    if (profileSession) return changeProfileFavorite({ type, id, present: !exists });
    if (!token) {
      if (type === 'apartment') state.favorites = exists ? state.favorites.filter(value => value !== id) : [...state.favorites, id];
      state.favoriteItems = exists ? state.favoriteItems.filter(item => item.type !== type || item.id !== id) : [...state.favoriteItems, property];
      return;
    }
    state.favoriteBusy = true; state.favoriteError = '';
    try {
      const result = await catalogRequest(exists ? `favorites/${type}/${id}` : 'favorites', { token, method: exists ? 'DELETE' : 'POST', ...(exists ? {} : { body: { type, id } }) });
      if (token === sessionToken) {
        if (type === 'apartment') state.favorites = exists ? state.favorites.filter(value => value !== id) : [...state.favorites, id];
        state.favoriteItems = exists ? state.favoriteItems.filter(item => item.type !== type || item.id !== id) : [...state.favoriteItems, result?.item || property];
      }
    } catch { if (token === sessionToken) state.favoriteError = 'Не удалось изменить избранное.'; }
    finally { state.favoriteBusy = false; }
  }
  function resetMaterials() {
    clearSelection(); state.screenshots = []; state.favorites = []; state.favoriteItems = []; state.favoriteError = '';
    materialsController?.abort(); profileSession = false; state.materialsStatus = null;
    screenshotDeleteController?.abort(); screenshotDeleteController = null; removedScreenshotIds.clear();
    state.screenshotDeleteBusyId = null; state.screenshotDeleteError = '';
    favoriteQueue = Promise.resolve(); favoritePending = 0; state.favoriteBusy = false;
    sessionToken = ''; hasSession.value = false;
  }
  function requestView(kind, options = {}, item = state.selected) {
    if (!item) return false;
    const flatId = typeof item.sceneObjectKey === 'string' ? item.sceneObjectKey.trim() : '';
    if (kind === 'tour' && window.IdelConfig?.tourYesConnector && flatId &&
        typeof window.ue?.yes?.command === 'function') {
      sendEnvironmentCommand({ cmd: 'flat', flatId, view: 'tour' });
      return true;
    }
    send(`scene.apartment.${kind}`, { id: item.id, sceneObjectKey: item.sceneObjectKey || null, ...options });
    return true;
  }
  async function restore(next = {}) {
    if (next.propertyType && next.propertyType !== state.propertyType) await setPropertyType(next.propertyType, false);
    if (next.filters) await setFilters(next.filters, false);
    if (next.mode) setMode(next.mode, false);
    if (Number.isInteger(next.floorView)) setFloor(next.floorView, false);
    if (next.floorView === null && state.mode !== 'floors') clearFloor();
    if ('selectedId' in next && (next.selectedId !== state.selectedId || next.selectedId !== null && !state.selected)) await select({ id: next.selectedId });
    if (typeof next.detailsOpen === 'boolean' && state.selected) state.detailsOpen = next.detailsOpen;
  }
  onUnmounted(() => { screenshotDeleteController?.abort(); materialsController?.abort(); close(false); clearTimeout(captureTimer); });
  return { state, hasSession, snapshot, open, close, closeList, refresh, loadMetadata, setPropertyType, setFilters, setMode, setFloor, clearFloor, select, details, closeDetails, capture, beginCapture, clearCapture, setScreenshot, applyScreenshotUpload, loadScreenshot, removeScreenshot, requestScreenshotRemoval, getMaterials, setMaterials, resetMaterials, sceneReady, setSessionToken, reloadMaterials, changeProfileFavorite, toggleFavorite, requestView, restore };
}
