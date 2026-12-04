const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const policy = require('../scripts/photo-thumbnails-policy');

const SOURCE_DIR = path.join(__dirname, '..', 'assets/images/photography');
const THUMB_DIR = path.join(__dirname, '..', 'assets/images/photography-thumbs');

describe('thumbName', () => {
  test('maps every supported original extension to a jpeg thumbnail name', () => {
    assert.equal(policy.thumbName('2026-10-20_Patagonia_Condor.jpg'), '2026-10-20_Patagonia_Condor.jpg');
    assert.equal(policy.thumbName('2024-01-01_Shot.JPEG'), '2024-01-01_Shot.jpg');
    assert.equal(policy.thumbName('photo.png'), 'photo.jpg');
    assert.equal(policy.thumbName('photo.webp'), 'photo.jpg');
  });
});

describe('problemsFor', () => {
  const ok = {
    width: 600,
    height: 800,
    format: 'jpeg',
    bytes: 90 * 1024
  };

  test('accepts an 800px long-side jpeg under the size cap', () => {
    assert.deepEqual(policy.problemsFor(ok, 'thumb.jpg'), []);
  });

  test('flags non-jpeg output, oversize dimensions, and files above 120 KB', () => {
    const problems = policy.problemsFor(
      { width: 1200, height: 800, format: 'png', bytes: 150 * 1024 },
      'thumb.jpg'
    );
    assert.ok(problems.some((p) => p.includes('not jpeg')));
    assert.ok(problems.some((p) => p.includes('long side')));
    assert.ok(problems.some((p) => p.includes('over 120')));
  });

  test('uses the larger of width and height when checking the long side', () => {
    const problems = policy.problemsFor(
      { width: 500, height: 900, format: 'jpeg', bytes: 80 * 1024 },
      'tall.jpg'
    );
    assert.ok(problems.some((p) => p.includes('long side is 900')));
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

  test('allows writes into the thumbs sibling folder', () => {
    const dest = path.join(THUMB_DIR, '2026-10-20_Patagonia_Condor.jpg');
    assert.doesNotThrow(() => policy.assertOutsideOriginals(dest, SOURCE_DIR));
  });
});