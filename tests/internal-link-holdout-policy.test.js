const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

// Documented arms from docs/improvement-log.md (internal_link_holdout, 2026-12-14).
const TREATMENT_SLUGS = [
  'quantifying_QB_success_Pt_1',
  'quantifying_QB_success_PT_2',
  'quantifying_QB_success_Pt_3',
  'combat-cognition-beta-announcement'
];

const HOLDOUT_SLUGS = ['octagon-elo-launch', 'QB_Injuries', 'Corona'];

function readPage(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function assertSlugLinked(markdown, slug) {
  assert.match(markdown, new RegExp(`/posts/${slug}/`));
}

function assertSlugAbsent(markdown, slug) {
  assert.doesNotMatch(markdown, new RegExp(`/posts/${slug}/`));
}

test('internal_link_holdout treatment posts are linked from About and Projects', () => {
  const about = readPage('pages/about.md');
  const projects = readPage('pages/projects.md');

  for (const slug of ['quantifying_QB_success_Pt_1', 'quantifying_QB_success_PT_2', 'quantifying_QB_success_Pt_3']) {
    assertSlugLinked(about, slug);
    assertSlugLinked(projects, slug);
  }

  assertSlugLinked(projects, 'combat-cognition-beta-announcement');
  assertSlugAbsent(about, 'combat-cognition-beta-announcement');
});

test('internal_link_holdout posts stay off About and Projects', () => {
  const about = readPage('pages/about.md');
  const projects = readPage('pages/projects.md');

  for (const slug of HOLDOUT_SLUGS) {
    assertSlugAbsent(about, slug);
    assertSlugAbsent(projects, slug);
  }
});

test('internal_link_holdout experiment is recorded in the improvement log', () => {
  const log = readPage('docs/improvement-log.md');
  assert.match(log, /\*\*key:\*\* `internal_link_holdout`/);
  const treatmentBlock = log.split('**Treatment (new links from About and/or Projects):**')[1];
  const holdoutBlock = log.split('**Holdout (no new links from any page):**')[1];
  assert.ok(treatmentBlock && holdoutBlock, 'log documents both arms');

  for (const slug of TREATMENT_SLUGS) {
    assert.match(treatmentBlock, new RegExp(`/posts/${slug}/`));
  }
  for (const slug of HOLDOUT_SLUGS) {
    assert.match(holdoutBlock, new RegExp(`/posts/${slug}/`));
  }
});