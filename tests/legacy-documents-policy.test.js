/**
 * App Store still links the pre-rename TreePage path for Combat Cognition's privacy PDF.
 * The legacy copy must stay byte-identical to the canonical document and out of the sitemap.
 */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const test = require('node:test');

const ROOT = path.resolve(__dirname, '..');
const CANONICAL = path.join(ROOT, 'assets/documents/combat-cognition-privacy-policy.pdf');
const LEGACY = path.join(ROOT, 'TreePage/assets/documents/combat-cognition-privacy-policy.pdf');
const CONFIG = path.join(ROOT, '_config.yml');

test('legacy combat cognition privacy PDF mirrors the canonical file', () => {
  assert.ok(fs.existsSync(CANONICAL), 'canonical privacy PDF must exist');
  assert.ok(fs.existsSync(LEGACY), 'legacy TreePage privacy PDF must exist');
  const canonical = fs.readFileSync(CANONICAL);
  const legacy = fs.readFileSync(LEGACY);
  assert.deepEqual(legacy, canonical);
});

test('_config.yml keeps legacy TreePage documents out of the sitemap', () => {
  const text = fs.readFileSync(CONFIG, 'utf8');
  const marker = 'path: "TreePage/assets/documents"';
  const start = text.indexOf(marker);
  assert.ok(start !== -1, 'expected TreePage/assets/documents defaults scope');
  const block = text.slice(start, start + 200);
  assert.match(block, /sitemap:\s*false/);
});