const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

test('latest_on_treeflow experiment clock matches site wiring', () => {
  const yaml = fs.readFileSync(path.join(ROOT, '_data/experiments.yml'), 'utf8');
  assert.match(yaml, /key: latest_on_treeflow/);
  assert.match(yaml, /started_at: 2026-12-15/);
  assert.match(yaml, /check_at: 2027-01-05/);
  assert.match(yaml, /read_at: 2027-01-12/);
  assert.doesNotMatch(yaml, /variants:\s*\[\s*\]/);

  const tracker = fs.readFileSync(path.join(ROOT, 'assets/js/track.js'), 'utf8');
  assert.match(tracker, /latest_on_treeflow/);
  assert.match(tracker, /treeflow-latest-block/);

  const block = fs.readFileSync(path.join(ROOT, '_includes/home-treeflow-latest.html'), 'utf8');
  assert.match(block, /id="treeflow-latest-block"/);
  assert.match(block, /\bhidden\b/, 'block starts hidden until treatment assignment in track.js');
  assert.match(block, /latest_on_treeflow_essay/);

  const footer = fs.readFileSync(path.join(ROOT, '_includes/footer.html'), 'utf8');
  assert.match(footer, /data-experiments=/);

  const home = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const blockPos = home.indexOf('home-treeflow-latest.html');
  const featurePos = home.indexOf('where: "homepage", "feature"');
  assert.ok(blockPos > -1 && featurePos > -1, 'homepage wires TreeFlow block and featured post');
  assert.ok(blockPos < featurePos, 'TreeFlow block stays above the featured writing post');
});