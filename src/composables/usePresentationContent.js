import { reactive, watch, onUnmounted } from 'vue';
import { catalogRequest } from '../api/catalog.js';

const validEntry = item => item && Number.isSafeInteger(item.id) && item.id > 0 && typeof item.target === 'string' && typeof item.name === 'string' && Array.isArray(item.description);

export function usePresentationContent(view, { loadChapterIndex = false, enabled = true, complexId = null } = {}) {
  const content = reactive({});
  const chapterIndex = reactive({ items: [], loaded: false, error: '' });
  let chapterRequest = null;
  const controllers = new Map();
  const contentRequests = new Map();

  async function loadChapters() {
    if (!enabled) return;
    if (chapterIndex.loaded) return;
    if (chapterRequest) return chapterRequest;
    const controller = new AbortController();
    controllers.set('chapter-index', controller);
    chapterRequest = (async () => {
      try {
        const data = await catalogRequest('presentation/chapters', { signal: controller.signal });
        if (!Array.isArray(data?.items)) throw new Error('Неверный ответ разделов');
        if (controller.signal.aborted) return;
        chapterIndex.items = data.items.filter(item => item && typeof item.chapter === 'string' && item.chapter && typeof item.name === 'string');
        chapterIndex.loaded = true;
        chapterIndex.error = '';
      } catch (error) {
        if (!controller.signal.aborted) chapterIndex.error = 'Не удалось загрузить камеры разделов.';
      } finally { if (controllers.get('chapter-index') === controller) controllers.delete('chapter-index'); }
    })();
    const request = chapterRequest;
    try { return await request; } finally { if (chapterRequest === request) chapterRequest = null; }
  }

  async function loadContent(chapter) {
    if (!enabled) return;
    if (typeof chapter !== 'string' || !chapterIndex.items.some(item => item.chapter === chapter) || content[chapter]?.loading || content[chapter]?.items) return;
    const controller = new AbortController();
    controllers.set(chapter, controller);
    content[chapter] = { items: null, loading: true, error: '' };
    try {
      const responses = [await catalogRequest(`presentation/objects?chapter=${encodeURIComponent(chapter)}`, { signal: controller.signal })];
      if (controller.signal.aborted) return;
      const items = responses.flatMap(data => {
        if (!Array.isArray(data?.items) || !data.items.every(validEntry)) throw new Error('Неверный ответ контента презентации');
        return data.items;
      });
      // Duplicates within one endpoint indicate ambiguous admin content.
      for (const response of responses) {
        if (new Set(response.items.map(item => item.target)).size !== response.items.length) throw new Error('Повторяющиеся ключи контента');
      }
      const merged = new Map();
      for (const item of items) {
        const previous = merged.get(item.target);
        merged.set(item.target, previous ? { ...previous, ...item, description: item.description.length ? item.description : previous.description, cameraCoordinates: item.cameraCoordinates || previous.cameraCoordinates || null, sceneObjectKey: item.sceneObjectKey || previous.sceneObjectKey || null } : item);
      }
      content[chapter] = { items: [...merged.values()], categories: Array.isArray(responses[0].meta?.categories) ? responses[0].meta.categories : [], loading: false, error: '' };
    } catch (error) {
      if (error.name !== 'AbortError' && !controller.signal.aborted) content[chapter] = { items: null, loading: false, error: 'Не удалось загрузить описание. Повторите попытку.' };
    } finally {
      if (controllers.get(chapter) === controller) controllers.delete(chapter);
    }
  }

  async function load(chapter) {
    if (contentRequests.has(chapter)) return contentRequests.get(chapter);
    const request = loadContent(chapter);
    contentRequests.set(chapter, request);
    try { await request; }
    finally { if (contentRequests.get(chapter) === request) contentRequests.delete(chapter); }
  }

  if (complexId) watch(complexId, (id, previous) => {
    if (id === previous) return;
    for (const controller of controllers.values()) controller.abort();
    controllers.clear(); contentRequests.clear(); chapterRequest = null;
    for (const key of Object.keys(content)) delete content[key];
    chapterIndex.items = []; chapterIndex.loaded = false; chapterIndex.error = '';
    if (id && loadChapterIndex) loadChapters();
  }, { flush: 'sync' });
  if (loadChapterIndex) loadChapters();
  watch(view, chapter => { if (enabled && chapterIndex.items.some(item => item.chapter === chapter)) load(chapter); }, { immediate: true });
  watch(() => chapterIndex.items.map(item => item.chapter).join('|'), () => {
    const chapter = view();
    if (enabled && chapterIndex.items.some(item => item.chapter === chapter)) load(chapter);
  });
  onUnmounted(() => { for (const controller of controllers.values()) controller.abort(); controllers.clear(); });
  return { content, load, chapterIndex, loadChapters };
}
