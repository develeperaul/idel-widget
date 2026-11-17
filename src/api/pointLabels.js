// Publish marker labels and optional Location appearance through BrowserSession.
export function createPointLabelPublisher({ read, log = message => console.log(message) }) {
  let latestRequest = 0;

  return async function publishPointLabels() {
    const request = ++latestRequest;
    try {
      const response = await read('presentation/chapters');
      if (!Array.isArray(response?.items)) throw new Error('chapters unavailable');
      const chapters = [...new Set(response.items.map(item => item?.chapter)
        .filter(chapter => typeof chapter === 'string' && chapter.trim()))];
      if (!chapters.length) throw new Error('chapters unavailable');
      const pages = await Promise.all(chapters.map(chapter =>
        read(`presentation/objects?chapter=${encodeURIComponent(chapter)}`)));
      if (request !== latestRequest) return { published: 0, superseded: true };
      if (pages.some(page => !Array.isArray(page?.items))) throw new Error('objects unavailable');

      const records = new Map();
      for (const [index, page] of pages.entries()) {
        const categories = chapters[index] === 'LOC' && Array.isArray(page.meta?.categories)
          ? new Map(page.meta.categories.map(category => [category.id, category])) : null;
        for (const item of page.items) {
          const pointId = typeof item?.cameraCoordinates === 'string' ? item.cameraCoordinates.trim() : '';
          if (!pointId) continue;
          const key = pointId.toLowerCase(); // Unreal Name comparisons are case-insensitive.
          const entry = records.get(key);
          if (entry) { entry.count++; continue; }
          const label = typeof item.name === 'string' ? item.name.trim() : '';
          const category = categories?.get(item.category);
          const appearance = category ? {
            category: category.id,
            iconBg: category.iconBg ?? '',
            pointIconUrl: category.pointIconUrl ?? '',
            pointIconActiveUrl: category.pointIconActiveUrl ?? '',
          } : {};
          records.set(key, { count: 1, payload: { pointId, label, ...appearance } });
        }
      }

      let published = 0, ambiguous = 0;
      for (const entry of records.values()) {
        if (entry.count !== 1) { ambiguous++; continue; }
        if (!entry.payload.label && !entry.payload.category) continue;
        log('IDEL_POINT_LABEL:' + JSON.stringify(entry.payload));
        published++;
      }
      const result = { published, ambiguous };
      log('IDEL_POINT_LABELS_DONE:' + JSON.stringify(result));
      return result;
    } catch {
      if (request !== latestRequest) return { published: 0, superseded: true };
      log('IDEL_POINT_LABEL_ERROR:Не удалось загрузить названия точек из API');
      return { published: 0, error: true };
    }
  };
}
