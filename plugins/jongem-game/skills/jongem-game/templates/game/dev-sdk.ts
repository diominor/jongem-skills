import type { Plugin } from 'vite';

/**
 * Local stand-in for the score SDK. The dev server answers the SDK path with this.
 * A production build keeps the real script tag and never includes this file.
 * The seed is fixed so a dev play and `window.__jongem.seed` name the same run.
 */
const DEV_SEED = '12345678';

const DEV_SDK_SOURCE = `(function () {
  if (window.JonGem) return;
  var state = 1;
  function next() {
    state = (state + 0x6d2b79f5) | 0;
    var t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  window.JonGem = {
    ready: function () {
      console.info('JonGem dev sdk: ready');
    },
    start: function (onBegin) {
      console.info('JonGem dev sdk: start');
      state = 0x${DEV_SEED};
      for (var i = 0; i < 8; i += 1) next();
      if (typeof onBegin === 'function') queueMicrotask(onBegin);
    },
    random: function () {
      return next();
    },
    tick: function (input) {
      return input | 0;
    },
    progress: function (board, value) {
      console.info('JonGem dev sdk: progress', board, value);
    },
    score: function (board, value) {
      console.info('JonGem dev sdk: score', board, value);
    },
    end: function () {
      console.info('JonGem dev sdk: end');
    },
    save: function () {
      return Promise.resolve();
    },
    load: function () {
      return Promise.resolve(null);
    }
  };
})();
`;

export function devScoreSdk(): Plugin {
  return {
    name: 'jongem-dev-score-sdk',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split('?')[0] !== '/sdk/v1.js') {
          next();
          return;
        }
        res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.end(DEV_SDK_SOURCE);
      });
    },
  };
}
