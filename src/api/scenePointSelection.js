// Resolve a clicked Unreal marker through the admin catalog and select the
// matching presentation item in this browser without requesting a camera move.
export function createScenePointSelector({ read, selectObject }) {
  let latestRequest = 0;

  return async function selectScenePoint(payload) {
    const request = ++latestRequest;
    const pointId = payload?.pointId;
    if (typeof pointId !== 'string' || !/^[A-Za-z0-9_-]+$/.test(pointId)) return false;

    try {
      const chapterResponse = await read('presentation/chapters');
      if (request !== latestRequest) return false;
      const chapters = Array.isArray(chapterResponse?.items)
        ? chapterResponse.items.filter(item => typeof item?.chapter === 'string' && item.chapter.length > 0)
        : [];
      if (!chapters.length) return false;
      const responses = await Promise.all(chapters.map(chapter =>
        read(`presentation/objects?chapter=${encodeURIComponent(chapter.chapter)}`)));
      if (request !== latestRequest) return false;
      const matches = responses.flatMap((response, index) =>
        Array.isArray(response?.items)
          ? response.items.filter(item => item?.cameraCoordinates === pointId &&
            Number.isSafeInteger(item.id) && item.id > 0)
            .map(item => ({ chapter: chapters[index].chapter, id: item.id }))
          : []);
      if (matches.length !== 1) return false;

      return Boolean(await selectObject(matches[0]));
    } catch {
      return false;
    }
  };
}
