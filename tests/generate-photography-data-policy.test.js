const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { loadBrowserScript } = require('./helpers');
const policy = require('../scripts/generate-photography-data-policy');

const win = loadBrowserScript('assets/js/util.js');
loadBrowserScript('assets/js/photo-utils.js', win);
const { parsePhotoFilename } = win.TreePage.photos;

describe('yamlString', () => {
  test('leaves simple paths and titles unquoted', () => {
    assert.equal(policy.yamlString('Cape_Town'), 'Cape_Town');
    assert.equal(policy.yamlString('/assets/images/photography/foo.jpg'), '/assets/images/photography/foo.jpg');
  });

  test('JSON-escapes titles with spaces or punctuation', () => {
    assert.equal(policy.yamlString('Cape, Town'), '"Cape, Town"');
    assert.equal(policy.yamlString('Title "quote"'), '"Title \\"quote\\""');
  });
});

describe('jpegName and siteUrl', () => {
  test('maps non-jpeg originals to jpeg derivative paths', () => {
    assert.equal(policy.jpegName('shot.PNG'), 'shot.jpg');
    assert.equal(
      policy.siteUrl('photography-thumbs', '2024-07-04_Flag.png'),
      '/assets/images/photography-thumbs/2024-07-04_Flag.jpg'
    );
  });

  test('keeps the original extension in the photography folder', () => {
    assert.equal(
      policy.siteUrl('photography', '2024-07-04_Flag.png'),
      '/assets/images/photography/2024-07-04_Flag.png'
    );
  });
});

describe('buildEntry', () => {
  test('matches photo-utils metadata and noon UTC dates', () => {
    const entry = policy.buildEntry('2023-08-18_Cape_Town_Table.jpg', parsePhotoFilename);
    assert.equal(entry.title, 'Table');
    assert.equal(entry.location, 'Cape, Town');
    assert.equal(entry.date, '2023-08-18T12:00:00.000Z');
    assert.equal(entry.thumbUrl, '/assets/images/photography-thumbs/2023-08-18_Cape_Town_Table.jpg');
    assert.equal(entry.previewUrl, '/assets/images/photography-previews/2023-08-18_Cape_Town_Table.jpg');
  });

  test('uses Unknown location when the parser finds none', () => {
    const entry = policy.buildEntry('2024-01-01_Sunset.jpg', parsePhotoFilename);
    assert.equal(entry.location, 'Unknown');
  });
});

describe('sortPhotos', () => {
  test('orders newest dated photos first and undated last', () => {
    const sorted = policy.sortPhotos([
      { filename: 'old.jpg', date: '2020-01-01T12:00:00.000Z' },
      { filename: 'nodate.jpg', date: null },
      { filename: 'new.jpg', date: '2024-06-01T12:00:00.000Z' }
    ]);
    assert.deepEqual(sorted.map((p) => p.filename), ['new.jpg', 'old.jpg', 'nodate.jpg']);
  });
});

describe('generate-photography-data check', () => {
  test('committed yaml matches the generator output', () => {
    const root = path.join(__dirname, '..');
    const { execFileSync } = require('node:child_process');
    execFileSync(process.execPath, [path.join(root, 'scripts/generate-photography-data.js'), '--check'], {
      cwd: root,
      stdio: 'pipe'
    });
  });
});