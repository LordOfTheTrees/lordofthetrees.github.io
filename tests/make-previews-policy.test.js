const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const policy = require('../scripts/make-previews-policy');

const SOURCE_DIR = path.join(__dirname, '..', 'assets/images/photography');
const PREVIEW_DIR = path.join(__dirname, '..', 'assets/images/photography-previews');

describe('previewName', () => {
  test('maps every supported original extension to a jpeg preview name', () => {
    assert.equal(policy.previewName('2026-10-20_Patagonia_Condor.jpg'), '2026-10-20_Patagonia_Condor.jpg');
    assert.equal(policy.previewName('2024-01-01_Shot.JPEG'), '2024-01-01_Shot.jpg');
    assert.equal(policy.previewName('photo.png'), 'photo.jpg');
    assert.equal(policy.previewName('photo.webp'), 'photo.jpg');
  });
});

describe('problemsFor', () => {
  const ok = {
    width: 1200,
    height: 1600,
    format: 'jpeg',
    bytes: 300 * 1024
  };

  test('accepts a 1600px long-side jpeg under the size cap', () => {
    assert.deepEqual(policy.problemsFor(ok, 'preview.jpg'), []);
  });

  test('flags non-jpeg output, oversize dimensions, and files above 500 KB', () => {
    const problems = policy.problemsFor(
      { width: 2000, height: 1600, format: 'png', bytes: 600 * 1024 },
      'preview.jpg'
    );
    assert.ok(problems.some((p) => p.includes('not jpeg')));
    assert.ok(problems.some((p) => p.includes('long side')));
    assert.ok(problems.some((p) => p.includes('over 500')));
  });

  test('uses the larger of width and height when checking the long side', () => {
    const problems = policy.problemsFor(
      { width: 900, height: 1700, format: 'jpeg', bytes: 100 * 1024 },
      'tall.jpg'
    );
    assert.ok(problems.some((p) => p.includes('long side is 1700')));
  });
});

describe('assertOutsideOriginals', () => {
  test('refuses to write into the photography originals folder', () => {
    const inside = path.join(SOURCE_DIR, 'would-corrupt-original.jpg');
    assert.throws(
      () => policy.assertOutsideOriginals(inside, SOURCE_DIR),
      /refusing to write into the originals folder/
    );
  });

  test('allows writes into the previews sibling folder', () => {
    const dest = path.join(PREVIEW_DIR, '2026-10-20_Patagonia_Condor.jpg');
    assert.doesNotThrow(() => policy.assertOutsideOriginals(dest, SOURCE_DIR));
  });
});