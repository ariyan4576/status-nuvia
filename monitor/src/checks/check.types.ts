/** What one check function reports back (before the runner judges speed). */
export interface CheckExecution {
  state: 'passed' | 'failed' | 'skipped';
  latencyMs: number | null;
  httpStatus: number | null;
  message: string | null;
}

export type CheckOutcome = 'ok' | 'slow' | 'fail' | 'skipped';

export interface CheckResult {
  serviceId: string;
  checkId: string;
  outcome: CheckOutcome;
  latencyMs: number | null;
  httpStatus: number | null;
  message: string | null;
  checkedAt: string;
}
