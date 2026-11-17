const assert = require('node:assert/strict');
(async () => {
const { createScenePointSelector } = await import('./src/api/scenePointSelection.js');

const chapters = { items: [
  { chapter: 'CAM_27', cameraCoordinates: 'CAM_27' },
  { chapter: 'AR', cameraCoordinates: 'AR' },
  { chapter: 'ZONE_X', cameraCoordinates: 'ZONE_X' },
] };
const data = {
  'presentation/objects?chapter=CAM_27': { items: [{ id: 501, cameraCoordinates: 'POINT_A' }] },
  'presentation/objects?chapter=AR': { items: [{ id: 1722, cameraCoordinates: 'IDL_AR_ARCH' }] },
  'presentation/objects?chapter=ZONE_X': { items: [{ id: 803, cameraCoordinates: null }] },
};
const reads = [];
const selected = [];
const select = createScenePointSelector({
  read: async path => { reads.push(path); return path === 'presentation/chapters' ? chapters : data[path]; },
  selectObject: async value => { selected.push(value); return true; },
});

assert.equal(await select({ pointId: 'IDL_AR_ARCH' }), true);
assert.deepEqual(selected, [{ chapter: 'AR', id: 1722 }]);
assert.equal(reads.includes('presentation/objects?chapter=CAM_27'), true);
assert.equal(reads.includes('presentation/objects?chapter=ZONE_X'), true);

const ambiguous = createScenePointSelector({
  read: async path => path === 'presentation/chapters' ? chapters : ({ items: [{ id: 1, cameraCoordinates: 'DUP' }] }),
  selectObject: async () => { throw new Error('must not select ambiguous result'); },
});
assert.equal(await ambiguous({ pointId: 'DUP' }), false);
assert.equal(await select({ pointId: 'NOT_IN_ADMIN' }), false);
assert.equal(await select({ pointId: 'IDL_AR_ARCH', groupName: 'ViewGroup.Wrong' }), true);
assert.equal(await select({ pointId: 'bad id' }), false);
console.log('PASS scene point selection: admin-driven chapter/id lookup, no group or point hardcode, no/duplicate matches');
})().catch(error => { console.error(error); process.exitCode = 1; });
