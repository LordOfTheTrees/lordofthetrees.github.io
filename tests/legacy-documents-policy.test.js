const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const CONFIG = path.join(ROOT, '_config.yml');
const CANONICAL_PDF = path.join(ROOT, 'assets/documents/combat-cognition-privacy-policy.pdf');
const LEGACY_PDF = path.join(ROOT, 'TreePage/assets/documents/combat-cognition-privacy-policy.pdf');

describe('legacy Combat Cognition privacy PDF (App Store URL)', () => {
  test('_config excludes TreePage/assets/documents from the sitemap like assets/documents', () => {
    const yaml = fs.readFileSync(CONFIG, 'utf8');
    assert.match(yaml, /path:\s*"assets\/documents"[\s\S]*?sitemap:\s*false/);
    assert.match(yaml, /path:\s*"TreePage\/assets\/documents"[\s\S]*?sitemap:\s*false/);
  });

  test('legacy path publishes a byte-identical copy of the canonical PDF', () => {
    assert.ok(fs.existsSync(CANONICAL_PDF), 'canonical PDF must exist');
    assert.ok(fs.existsSync(LEGACY_PDF), 'legacy TreePage PDF must exist');
    const canonical = fs.readFileSync(CANONICAL_PDF);
    const legacy = fs.readFileSync(LEGACY_PDF);
    assert.equal(legacy.compare(canonical), 0);
  });
});