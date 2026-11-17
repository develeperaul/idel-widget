const assert = require('node:assert/strict');

(async () => {
  const { createPointLabelPublisher } = await import('./src/api/pointLabels.js');
  const messages = [];
  const read = async path => path === 'presentation/chapters'
    ? { items: [{ chapter: 'AR' }, { chapter: 'AB' }, { chapter: 'LOC' }] }
    : path.endsWith('LOC') ? {
      items: [{ cameraCoordinates: 'ED15', name: 'НГЛУ', category: 'study' }, { cameraCoordinates: 'GA03', name: 'Ресторан', category: 'gastro' }],
      meta: { categories: [{ id: 'study', iconBg: '#26A69A', pointIconUrl: 'https://example.com/study.png', pointIconActiveUrl: 'https://example.com/study-active.png' }, { id: 'gastro', iconBg: '#AB47BC', pointIconUrl: null, pointIconActiveUrl: null }] },
    } : { items: path.endsWith('AR')
      ? [{ cameraCoordinates: 'P1', name: 'Название "один"' }, { cameraCoordinates: 'DUP', name: 'Первый' }]
      : [{ cameraCoordinates: 'dup', name: 'Второй' }, { cameraCoordinates: 'P2', name: 'Второй объект' }] };
  const publish = createPointLabelPublisher({ read, log: value => messages.push(value) });
  assert.deepEqual(await publish(), { published: 4, ambiguous: 1 });
  const labels = messages.filter(value => value.startsWith('IDEL_POINT_LABEL:')).map(value => JSON.parse(value.slice(17)));
  assert.deepEqual(labels, [{ pointId: 'P1', label: 'Название "один"' }, { pointId: 'P2', label: 'Второй объект' },
    { pointId: 'ED15', label: 'НГЛУ', category: 'study', iconBg: '#26A69A', pointIconUrl: 'https://example.com/study.png', pointIconActiveUrl: 'https://example.com/study-active.png' },
    { pointId: 'GA03', label: 'Ресторан', category: 'gastro', iconBg: '#AB47BC', pointIconUrl: '', pointIconActiveUrl: '' }]);
  const failures = [];
  const failed = createPointLabelPublisher({ read: async () => { throw Error('network'); }, log: value => failures.push(value) });
  assert.deepEqual(await failed(), { published: 0, error: true });
  assert.ok(failures[0].startsWith('IDEL_POINT_LABEL_ERROR:'));
  console.log('PASS point labels: API mapping, duplicate IDs, JSON quoting and failures');
})().catch(error => { console.error(error); process.exitCode = 1; });
