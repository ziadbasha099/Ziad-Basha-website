'use strict';

/**
 * logger.js — tiny structured (JSON-lines) logger with levels.
 * Vercel collects stdout/stderr, so one JSON object per line is searchable.
 * Never pass secrets, tokens, e-mails or file contents as context.
 */

const LOG_LEVELS = Object.freeze({ debug: 10, info: 20, warn: 30, error: 40 });
const DEFAULT_LEVEL = 'info';

/**
 * @param {string} [levelName] Minimum level to emit (debug|info|warn|error).
 * @param {(line: string) => void} [write] Output sink (injectable for tests).
 * @returns {{debug: Function, info: Function, warn: Function, error: Function}}
 * @example const log = createLogger('info'); log.info('submitted', { id });
 */
function createLogger(levelName = DEFAULT_LEVEL, write = (line) => process.stdout.write(`${line}\n`)) {
  const threshold = LOG_LEVELS[levelName] ?? LOG_LEVELS[DEFAULT_LEVEL];

  const emit = (level) => (message, context = {}) => {
    if (LOG_LEVELS[level] < threshold) return;
    write(JSON.stringify({ level, message, time: new Date().toISOString(), ...context }));
  };

  return {
    debug: emit('debug'),
    info: emit('info'),
    warn: emit('warn'),
    error: emit('error'),
  };
}

module.exports = { createLogger };
