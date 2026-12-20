export const errorCodes = ['configuration', 'forbidden', 'validation', 'unexpected'] as const;

export type ErrorCode = (typeof errorCodes)[number];
export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; code: ErrorCode };

export class AppError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message?: string,
  ) {
    super(message ?? code);
    this.name = 'AppError';
  }
}

export function actionFailure(error: unknown): ActionResult<never> {
  if (error instanceof AppError) return { ok: false, code: error.code };
  console.error('Unexpected application error', error);
  return { ok: false, code: 'unexpected' };
}
