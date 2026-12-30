/**
 * experience-chooser.js — the floating cinematic button opens a dialog with both experiences.
 * Without JavaScript or <dialog> support the button keeps linking to the first one.
 */
(() => {
  'use strict';

  const LOG_PREFIX = '[experience-chooser]';

  /**
   * Opens the dialog instead of following the link.
   * @param {MouseEvent} event Click on the floating button.
   * @param {HTMLDialogElement} dialog The chooser dialog.
   * @returns {void}
   */
  function openChooser(event, dialog) {
    const wantsNewTab = event.ctrlKey || event.metaKey || event.shiftKey;
    if (wantsNewTab) return;
    try {
      // The book opens in the language the visitor is reading now.
      const bookLink = dialog.querySelector('[data-exp-book]');
      bookLink?.setAttribute('href', `book/index.html?lang=${document.documentElement.lang === 'en' ? 'en' : 'ar'}`);
      dialog.showModal();
      event.preventDefault();
    } catch (error) {
      console.error(`${LOG_PREFIX} Could not open the chooser; following the link instead.`, error);
    }
  }

  /** Wires the button, the backdrop and the close button. @returns {void} */
  function init() {
    const button = document.querySelector('[data-fab-cine]');
    const dialog = document.querySelector('[data-exp-chooser]');
    if (!button || !dialog || typeof dialog.showModal !== 'function') return;
    button.addEventListener('click', (event) => openChooser(event, dialog));
    dialog.addEventListener('click', (event) => {
      const isBackdrop = event.target === dialog;
      if (isBackdrop || event.target.closest('[data-exp-close]')) dialog.close();
    });
  }

  if (typeof document !== 'undefined') init();
})();
