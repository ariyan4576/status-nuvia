// Every tunable number lives here, so rules are never scattered across files.

/** How many days the uptime bars show. */
export const HISTORY_DAYS = 90;

/** If the newest check is older than this, the page warns that data is delayed. */
export const STALE_AFTER_MINUTES = 15;

/** A component is only called "outage" after this many failed runs in a row. */
export const FAILURES_BEFORE_OUTAGE = 2;

export const DEFAULT_CHECK_TIMEOUT_MS = 10_000;

/** A successful check slower than this counts as "degraded". */
export const DEFAULT_SLOW_MS = 3_000;
