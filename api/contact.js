'use strict';

/** POST /api/contact — e-mails a short message from the book page to the owner. */
const { createContactHandler } = require('./_lib/contactHandler');
const { getServices } = require('./_lib/services');

module.exports = createContactHandler(getServices);
