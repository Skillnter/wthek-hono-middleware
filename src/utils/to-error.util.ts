/**
 * Wraps a thrown value that isn't an `Error` (a string, an object, `null`), so
 * Hono passes it to the error handler instead of failing the request outside
 * it. The value is kept as `cause`, never as the message.
 *
 * @param {unknown} value - The thrown value.
 * @returns {Error} The value itself if it is an `Error`, otherwise a wrapper.
 */
export const toError = (value: unknown): Error =>
  value instanceof Error
    ? value
    : Object.assign(new Error("Non-error thrown"), { cause: value });
