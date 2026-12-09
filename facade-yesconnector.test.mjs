import assert from 'node:assert/strict';

const yes = [];
globalThis.window = { IdelConfig: { apiBaseUrl: 'https://example.test/api' }, ue: { yes: { command: json => yes.push(JSON.parse(json)) } }, dispatchEvent() {} };
globalThis.location = { href: 'https://example.test/', protocol: 'https:' };
globalThis.CustomEvent = class { constructor(type, options) { this.detail = options.detail; } };
const { setDataGateway } = await import('./src/api/dataGateway.js');
const { useApartments } = await import('./src/composables/useApartments.js');
const flat = (id, section, rooms, status = 'available') => ({ id, section: { id: section }, sceneObjectKey: `IDL_K1_L3_S${section}_F${id}`, apartment: { rooms, isStudio: false }, status, area: 42 });
const all = [flat(1, 1, 1), flat(2, 2, 2), flat(3, 2, 2, 'sold')];
setDataGateway(async path => {
  if (path.startsWith('properties/filters')) return { options: { section: [{ value: 1, facadeViewpointId: 'IDL_K1_S1' }, { value: 2, facadeViewpointId: 'IDL_K1_S2' }] }, bounds: {} };
  if (path.startsWith('properties?')) {
    const q = new URL(path, 'https://example.test/').searchParams;
    const items = all.filter(item => q.getAll('status[]').includes(item.status) && (!q.has('section') || item.section.id === Number(q.get('section'))));
    return { items, meta: { hasNext: false, totalPages: 1 } };
  }
  throw new Error(path);
});
const a = useApartments({ facadeOwner: true });
await a.open(false);
await new Promise(resolve => setTimeout(resolve, 0));
assert.deepEqual(yes.find(x => x.cmd === 'flatInfoBatch').items.map(x => x.flatId), all.map(x => x.sceneObjectKey));
assert.ok(yes.findIndex(x => x.cmd === 'flatInfoComplete') < yes.findIndex(x => x.cmd === 'flatFilter'));
assert.deepEqual(yes.findLast(x => x.cmd === 'flatFilter').ids, [all[0].sceneObjectKey, all[1].sceneObjectKey]);
await a.setFilters({ section: 1 });
await new Promise(resolve => setTimeout(resolve, 0));
assert.deepEqual(yes.findLast(x => x.cmd === 'flatFilter').ids, [all[0].sceneObjectKey]);
assert.deepEqual(yes.findLast(x => x.cmd === 'sectionCounts').items, [{ corpus: 1, section: 1, count: 1 }, { corpus: 1, section: 2, count: 0 }]);
a.close(false);
assert.equal(yes.findLast(x => x.cmd === 'pickActive').on, false);
let resolveCatalog;
setDataGateway(path => {
  if (path.startsWith('properties/filters')) return Promise.resolve({ options: { section: [{ value: 1, facadeViewpointId: 'IDL_K1_S1' }, { value: 2, facadeViewpointId: 'IDL_K1_S2' }] }, bounds: {} });
  const q = new URL(path, 'https://example.test/').searchParams;
  if (q.getAll('status[]').length > 1) return new Promise(resolve => { resolveCatalog = resolve; });
  const items = all.filter(item => item.status === 'available' && (!q.has('section') || item.section.id === Number(q.get('section'))));
  return Promise.resolve({ items, meta: { hasNext: false, totalPages: 1 } });
});
yes.length = 0;
const b = useApartments({ facadeOwner: true });
await b.open(false);
await b.setFilters({ section: 2 });
resolveCatalog({ items: all, meta: { hasNext: false, totalPages: 1 } });
await new Promise(resolve => setTimeout(resolve, 0));
assert.deepEqual(yes.filter(x => x.cmd === 'flatFilter').map(x => x.ids), [[all[1].sceneObjectKey]], 'stale results must not override the chosen section');
b.close(false);
console.log('PASS: facade catalog, filtered IDs, section counts and cleanup');
