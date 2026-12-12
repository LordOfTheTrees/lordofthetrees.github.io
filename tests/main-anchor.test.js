const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { loadBrowserScript } = require('./helpers');

function bootMain({ anchors = [], resolveTarget }) {
  const listeners = {};
  const win = {
    TreePage: { debounce: (fn) => fn },
    location: { origin: 'https://treepage.test', pathname: '/pages/about/' },
    NETLIFY_FUNCTIONS_URL: '',
  };

  win.document = {
    addEventListener(type, fn) {
      listeners[type] = fn;
    },
    querySelector(selector) {
      if (typeof resolveTarget === 'function') return resolveTarget(selector);
      return null;
    },
    querySelectorAll(selector) {
      if (selector === 'a[href^="#"]') return anchors;
      return [];
    },
    getElementById: () => null,
  };
  win.window = win;
  win.history = { pushState: () => {} };
  win.matchMedia = () => ({ matches: false });

  loadBrowserScript('assets/js/main.js', win);
  assert.equal(typeof listeners.DOMContentLoaded, 'function');
  listeners.DOMContentLoaded();
  return win;
}

function anchor(href) {
  const link = {
    getAttribute(name) {
      return name === 'href' ? href : null;
    },
    addEventListener(type, fn) {
      if (type === 'click') this._onClick = fn;
    },
    click(event) {
      this._onClick(event);
    },
  };
  return link;
}

describe('main.js smooth anchor scrolling', () => {
  test('ignores bare href="#" without calling querySelector("#")', () => {
    const link = anchor('#');
    bootMain({
      anchors: [link],
      resolveTarget(selector) {
        if (selector === '#') throw new Error('querySelector("#") is invalid');
        return null;
      },
    });

    assert.doesNotThrow(() => link.click({ preventDefault() {} }));
  });

  test('scrolls named in-page targets and updates history', () => {
    const events = { prevented: false, scrolled: false, pushed: null };
    const target = {
      scrollIntoView(opts) {
        events.scrolled = opts;
      },
      focus() {},
    };
    const link = anchor('#main');
    const win = bootMain({
      anchors: [link],
      resolveTarget(selector) {
        return selector === '#main' ? target : null;
      },
    });
    win.history.pushState = (_state, _title, hash) => {
      events.pushed = hash;
    };

    link.click({
      preventDefault() {
        events.prevented = true;
      },
    });

    assert.equal(events.prevented, true);
    assert.deepEqual(events.scrolled, { behavior: 'smooth' });
    assert.equal(events.pushed, '#main');
  });
});