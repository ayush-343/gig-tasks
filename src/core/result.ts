/** The outcome of an operation that can fail in a way the user should hear about. */
export type Result<T, F> = { ok: true; value: T } | { ok: false; failure: F };

export const success = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const failure = <F>(reason: F): Result<never, F> => ({ ok: false, failure: reason });
