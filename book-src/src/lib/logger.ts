/** Minimal levelled logger; DEBUG is silenced in production builds. */
const LOG_PREFIX = '[book]';

export const logger = {
  debug(message: string): void {
    if (import.meta.env.DEV) console.debug(`${LOG_PREFIX} ${message}`);
  },
  info(message: string): void {
    console.info(`${LOG_PREFIX} ${message}`);
  },
  error(message: string, cause?: unknown): void {
    console.error(`${LOG_PREFIX} ${message}`, cause ?? '');
  },
};
