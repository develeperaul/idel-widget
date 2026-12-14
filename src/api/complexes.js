import { catalogRequest, mediaUrl } from './catalog.js';

/** Load the active directory without inventing project identifiers or media. */
export async function loadComplexes({ signal, request = catalogRequest } = {}) {
  const data = await request('complexes', { signal });
  if (!Array.isArray(data?.items)) throw new Error('Сервер вернул некорректный список ЖК.');
  const ids = new Set();
  return data.items.map(item => {
    if (!Number.isSafeInteger(item?.id) || item.id < 1 || typeof item.name !== 'string' || !item.name.trim() || ids.has(item.id)) {
      throw new Error('Сервер вернул некорректные данные ЖК.');
    }
    ids.add(item.id);
    const images = Array.isArray(item.images) ? item.images.map(value => mediaUrl(value)).filter(Boolean) : [];
    const preview = mediaUrl(item.previewImage);
    if (!images.length && preview) images.push(preview);
    return { id: String(item.id), name: item.name.trim(), logo: mediaUrl(item.logo), developerLogo: mediaUrl(item.developerLogo), privacyPolicy: item.privacyPolicy && ['html', 'text'].includes(item.privacyPolicy.type) && typeof item.privacyPolicy.text === 'string' ? item.privacyPolicy : null, telegramQr: mediaUrl(item.telegramQr), maxQr: mediaUrl(item.maxQr), images };
  });
}
