/**
 * project-deck.js — fanned, looping deck of project cards (cinematic page only).
 *
 * The active card stands upright; its neighbours fan out left and right. Distance to the active
 * card is computed with a wrap, so the deck is a loop: after the last card comes the first.
 * JS only writes `--offset`, `--abs` and `data-state`; all geometry lives in project-deck.css.
 *
 * Under prefers-reduced-motion the fan is never enabled: visitors get the plain card grid.
 *
 * Markup contract (see the PROJECT-DECK section in cinematic.html):
 *   [data-deck] > [data-deck-stage] > [data-deck-card]*, [data-deck-prev], [data-deck-next],
 *   [data-deck-counter], [data-deck-label="visit"] (translated text), [data-deck-aria="…"] (aria-label).
 *
 * To remove the feature: delete this file, project-deck.css, their tags and the PROJECT-DECK block.
 */
(() => {
  'use strict';

  /* ---------- Constants ---------- */
  const LOG_PREFIX = '[project-deck]';
  const LANGUAGE_APPLIED_EVENT = 'app:language-applied'; // must match app.js
  const DEFAULT_LANGUAGE = 'ar';
  const DEFAULT_LOCALE = 'en-US';
  const NUMBER_LOCALES = Object.freeze({ ar: 'ar-EG', en: 'en-US' });
  const FAN_CLASS = 'is-fan';
  const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
  const MAX_FAN_DISTANCE = 2; // mirrors --deck-visible in project-deck.css
  const SWIPE_THRESHOLD_PX = 48;
  const SWIPE_HORIZONTAL_RATIO = 1.5; // horizontal travel must clearly beat vertical travel
  const INTERACTIVE_SELECTOR = 'a, button';
  const KEY_LEFT = 'ArrowLeft';
  const KEY_RIGHT = 'ArrowRight';
  const SELECTORS = Object.freeze({
    root: '[data-deck]',
    stage: '[data-deck-stage]',
    cards: '[data-deck-card]',
    prev: '[data-deck-prev]',
    next: '[data-deck-next]',
    counter: '[data-deck-counter]',
    controls: '[data-deck-controls]',
    translatedText: '[data-deck-label]',
    translatedAria: '[data-deck-aria]',
  });
  const CARD_STATE = Object.freeze({ ACTIVE: 'active', NEAR: 'near', FAR: 'far', HIDDEN: 'hidden' });
  const LABELS = Object.freeze({
    ar: Object.freeze({
      region: 'مشاريع مختارة',
      prev: 'المشروع السابق',
      next: 'المشروع التالي',
      visit: 'زيارة الموقع',
      slide: '{current} من {total}',
    }),
    en: Object.freeze({
      region: 'Selected projects',
      prev: 'Previous project',
      next: 'Next project',
      visit: 'Visit site',
      slide: '{current} of {total}',
    }),
  });

  /* ---------- Pure helpers (unit-tested in project-deck.test.js) ---------- */

  /**
   * Signed shortest distance from the active card to a card, wrapping around the deck.
   * @param {number} index Card index.
   * @param {number} activeIndex Index of the active card.
   * @param {number} count Number of cards (non-integers or < 1 give 0).
   * @returns {number} Offset in (-count/2, count/2]; negative = before the active card.
   * @example wrapOffset(5, 0, 6); // -1 (the last card sits just before the first)
   */
  function wrapOffset(index, activeIndex, count) {
    if (!Number.isInteger(count) || count < 1) return 0;
    const forward = (((index - activeIndex) % count) + count) % count;
    return forward > count / 2 ? forward - count : forward;
  }

  /**
   * Moves the active index and wraps it into range.
   * @param {number} activeIndex Current index.
   * @param {number} delta Steps to move (negative goes back).
   * @param {number} count Number of cards.
   * @returns {number} New index in 0..count-1 (0 for an invalid count).
   * @example stepIndex(5, 1, 6); // 0
   */
  function stepIndex(activeIndex, delta, count) {
    if (!Number.isInteger(count) || count < 1) return 0;
    return (((activeIndex + delta) % count) + count) % count;
  }

  /**
   * Names how a card should be drawn for its offset.
   * @param {number} offset Signed offset from wrapOffset.
   * @returns {string} One of CARD_STATE values.
   */
  function cardState(offset) {
    const distance = Math.abs(offset);
    if (distance === 0) return CARD_STATE.ACTIVE;
    if (distance === 1) return CARD_STATE.NEAR;
    return distance <= MAX_FAN_DISTANCE ? CARD_STATE.FAR : CARD_STATE.HIDDEN;
  }

  /**
   * Turns a swipe into a step. Swiping toward the side where the next cards fan out advances.
   * @param {number} deltaX Horizontal travel in px (negative = leftwards).
   * @param {number} deltaY Vertical travel in px.
   * @param {boolean} isRtl Whether the page reads right-to-left (the fan is mirrored).
   * @returns {number} +1 (next), -1 (previous) or 0 (not a deliberate horizontal swipe).
   */
  function swipeStep(deltaX, deltaY, isRtl) {
    if (!Number.isFinite(deltaX) || !Number.isFinite(deltaY)) return 0;
    const travel = Math.abs(deltaX);
    if (travel < SWIPE_THRESHOLD_PX || travel < Math.abs(deltaY) * SWIPE_HORIZONTAL_RATIO) return 0;
    const step = deltaX < 0 ? 1 : -1;
    return isRtl ? -step : step;
  }

  /**
   * Fills `{name}` placeholders.
   * @param {string} template Text such as "{current} / {total}".
   * @param {Record<string, string|number>} values Replacement values.
   * @returns {string} Filled text; unknown placeholders are kept as written.
   * @example formatTemplate('{a}-{b}', { a: 1, b: 2 }); // "1-2"
   */
  function formatTemplate(template, values) {
    return String(template).replace(/\{(\w+)\}/g, (match, key) => (key in values ? String(values[key]) : match));
  }

  /**
   * Formats a number for the UI language (Arabic-Indic digits for "ar").
   * @param {number} value Number to format.
   * @param {string} lang UI language code.
   * @returns {string} Localised digits.
   */
  function formatNumber(value, lang) {
    return new Intl.NumberFormat(NUMBER_LOCALES[lang] ?? DEFAULT_LOCALE).format(value);
  }

  /* ---------- DOM setup ---------- */

  /**
   * Collects the elements the deck drives.
   * @param {HTMLElement} root The [data-deck] element.
   * @returns {{stage: HTMLElement, cards: HTMLElement[], prev: HTMLElement, next: HTMLElement,
   *   counter: HTMLElement, controls: HTMLElement}} Element references.
   * @throws {Error} When a required element is missing.
   */
  function queryParts(root) {
    const parts = {
      stage: root.querySelector(SELECTORS.stage),
      cards: Array.from(root.querySelectorAll(SELECTORS.cards)),
      prev: root.querySelector(SELECTORS.prev),
      next: root.querySelector(SELECTORS.next),
      counter: root.querySelector(SELECTORS.counter),
      controls: root.querySelector(SELECTORS.controls),
    };
    const isComplete = parts.stage && parts.prev && parts.next && parts.counter && parts.controls;
    if (!isComplete || parts.cards.length === 0) {
      throw new Error('Deck markup is incomplete (stage, cards, prev/next, counter, controls).');
    }
    return parts;
  }

  /**
   * Wires one deck.
   * @param {HTMLElement} root The [data-deck] element.
   * @returns {void}
   * @throws {Error} When the markup is incomplete.
   */
  function createDeck(root) {
    const { stage, cards, prev, next, counter, controls } = queryParts(root);
    const count = cards.length;
    const reducedMotionQuery = window.matchMedia(REDUCED_MOTION_QUERY);
    const state = { activeIndex: 0, language: DEFAULT_LANGUAGE, isFan: false, swipeStart: null };

    /** Current label dictionary. */
    const labels = () => LABELS[state.language];
    /** True when the page reads right-to-left. */
    const isRtl = () => document.documentElement.dir === 'rtl';

    /** Makes a non-active card unreachable (fan mode) or reachable again (list mode). */
    function setCardAccess(card, isActive) {
      const isHiddenFromUser = state.isFan && !isActive;
      card.toggleAttribute('inert', isHiddenFromUser);
      if (isHiddenFromUser) card.setAttribute('aria-hidden', 'true');
      else card.removeAttribute('aria-hidden');
    }

    /** Writes geometry variables, state and accessibility attributes for every card. */
    function render() {
      cards.forEach((card, index) => {
        const offset = wrapOffset(index, state.activeIndex, count);
        card.style.setProperty('--offset', String(offset));
        card.style.setProperty('--abs', String(Math.abs(offset)));
        card.dataset.state = cardState(offset);
        card.setAttribute('aria-label', formatTemplate(labels().slide, {
          current: formatNumber(index + 1, state.language),
          total: formatNumber(count, state.language),
        }));
        setCardAccess(card, offset === 0);
      });
      counter.textContent = `${formatNumber(state.activeIndex + 1, state.language)} / ${formatNumber(count, state.language)}`;
    }

    /** Moves the deck by a number of steps (wraps around). */
    function go(delta) {
      state.activeIndex = stepIndex(state.activeIndex, delta, count);
      render();
    }

    /** Applies translated texts and aria-labels, then redraws. */
    function applyLanguage(lang) {
      state.language = LABELS[lang] ? lang : DEFAULT_LANGUAGE;
      root.querySelectorAll(SELECTORS.translatedText).forEach((element) => {
        element.textContent = labels()[element.dataset.deckLabel] ?? element.textContent;
      });
      [root, ...root.querySelectorAll(SELECTORS.translatedAria)].forEach((element) => {
        const text = labels()[element.dataset.deckAria];
        if (text) element.setAttribute('aria-label', text);
      });
      render();
    }

    /** Fan on when motion is allowed; plain grid otherwise. */
    function syncMode() {
      state.isFan = !reducedMotionQuery.matches;
      root.classList.toggle(FAN_CLASS, state.isFan);
      render();
    }

    /** Arrow keys step the deck while focus is inside it (mirrored in RTL). */
    function handleKeydown(event) {
      if (!state.isFan || (event.key !== KEY_LEFT && event.key !== KEY_RIGHT)) return;
      const towardNext = (event.key === KEY_LEFT) === isRtl();
      event.preventDefault();
      go(towardNext ? 1 : -1);
    }

    /** Remembers where a swipe starts (ignores presses on links and buttons). */
    function handlePointerDown(event) {
      if (!state.isFan || !event.isPrimary || event.target.closest(INTERACTIVE_SELECTOR)) return;
      state.swipeStart = { x: event.clientX, y: event.clientY };
    }

    /** Turns a finished horizontal drag into a step. */
    function handlePointerUp(event) {
      if (!state.swipeStart) return;
      const step = swipeStep(event.clientX - state.swipeStart.x, event.clientY - state.swipeStart.y, isRtl());
      state.swipeStart = null;
      if (step !== 0) go(step);
    }

    prev.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    root.addEventListener('keydown', handleKeydown);
    stage.addEventListener('pointerdown', handlePointerDown);
    stage.addEventListener('pointerup', handlePointerUp);
    stage.addEventListener('pointercancel', () => { state.swipeStart = null; });
    reducedMotionQuery.addEventListener('change', syncMode);
    document.addEventListener(LANGUAGE_APPLIED_EVENT, (event) => applyLanguage(event.detail?.lang));

    controls.hidden = count < 2;
    applyLanguage(document.documentElement.lang || DEFAULT_LANGUAGE);
    syncMode();
  }

  /** Entry point: failures leave the readable grid in place. @returns {void} */
  function init() {
    document.querySelectorAll(SELECTORS.root).forEach((root) => {
      try {
        createDeck(root);
      } catch (error) {
        console.error(`${LOG_PREFIX} Deck disabled, showing the plain card grid:`, error);
      }
    });
  }

  if (typeof document !== 'undefined') init();

  // Expose pure helpers for unit tests (Node); ignored in the browser.
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { wrapOffset, stepIndex, cardState, swipeStep, formatTemplate, formatNumber, CARD_STATE };
  }
})();
