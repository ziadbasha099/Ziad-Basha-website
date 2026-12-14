/**
 * floating-cta.js — warms up the cinematic page when a visitor shows interest in the
 * floating button, so the jump feels instant without costing anyone who ignores it.
 *
 * On first hover, focus or touch it prefetches cinematic.html and the first hero frame.
 * Skipped entirely when the visitor has Data Saver on.
 */
(() => {
  'use strict';

  const LOG_PREFIX = '[floating-cta]';
  const BUTTON_SELECTOR = '[data-fab-cine]';
  const FIRST_FRAME_URL = 'frames/f0001.webp';
  const WARM_UP_EVENTS = Object.freeze(['pointerenter', 'focus', 'touchstart']);

  /**
   * Appends a <link rel="prefetch"> hint to the document head.
   * @param {string} href Resource to fetch ahead of time.
   * @param {string} [asType] Optional `as` value (for example "image").
   * @returns {void}
   */
  function addPrefetchHint(href, asType) {
    const hint = document.createElement('link');
    hint.rel = 'prefetch';
    hint.href = href;
    if (asType) hint.as = asType;
    document.head.append(hint);
  }

  /**
   * Whether the visitor asked the browser to save data.
   * @returns {boolean} True when prefetching should be skipped.
   */
  function prefersSavingData() {
    return Boolean(navigator.connection && navigator.connection.saveData);
  }

  /** Wires the one-time warm-up to the floating button. @returns {void} */
  function init() {
    const button = document.querySelector(BUTTON_SELECTOR);
    if (!button || prefersSavingData()) return;
    const warmUp = () => {
      try {
        addPrefetchHint(button.getAttribute('href') ?? 'cinematic.html');
        addPrefetchHint(FIRST_FRAME_URL, 'image');
      } catch (error) {
        console.warn(`${LOG_PREFIX} Could not prefetch the cinematic page:`, error);
      }
    };
    WARM_UP_EVENTS.forEach((eventName) => button.addEventListener(eventName, warmUp, { once: true, passive: true }));
  }

  if (typeof document !== 'undefined') init();
})();
