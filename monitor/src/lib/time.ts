export const nowIso = (): string => new Date().toISOString();

export const elapsedMs = (startedAt: number): number => Math.round(performance.now() - startedAt);
