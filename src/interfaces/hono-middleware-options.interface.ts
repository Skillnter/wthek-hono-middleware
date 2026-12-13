import type { Context } from "hono";

/**
 * Configuration options for `KitHonoMiddleware` and `KitHonoErrorHandler`.
 *
 * @example
 * ```typescript
 * import type { IKitHonoMiddlewareOptions } from "@wthek/hono-middleware";
 *
 * const options: IKitHonoMiddlewareOptions = {
 *   log: true,
 *   handleUnknownErrors: true,
 * };
 * ```
 */
export interface IKitHonoMiddlewareOptions {
  /**
   * Logs every error the handler sees. `true` logs with `console.error`; a
   * function receives the error and the context (for Pino, Winston).
   *
   * @default false
   */
  // eslint-disable-next-line no-unused-vars
  log?: boolean | ((error: unknown, c: Context) => void);

  /**
   * Answers errors that aren't `http-error-kit` errors in the kit's format too.
   * A Hono `HTTPException` keeps its status, and its message when it is 4xx; an
   * `HTTPException` built with a `res` is sent as that response. Anything else
   * becomes a 500 that reveals nothing.
   *
   * When `false`, those errors get Hono's default answers: an `HTTPException`
   * its own response, anything else the text "Internal Server Error" with 500.
   *
   * @default false
   */
  handleUnknownErrors?: boolean;
}
