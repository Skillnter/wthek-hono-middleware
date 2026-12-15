import type { Context, Env, NotFoundHandler } from "hono";
import { NotFoundError, serializeKitError } from "http-error-kit";
import { sendSerializedError } from "../utils";

/**
 * Returns a handler for `app.notFound()` that answers requests no route matched
 * with a kit `NotFoundError`, so they get the same format as every other error
 * (Problem Details when it's on, with the path as `instance`) instead of
 * Hono's "404 Not Found" text.
 *
 * @returns {NotFoundHandler} The Hono not-found handler.
 *
 * @example
 * ```typescript
 * app.notFound(KitHonoNotFoundHandler());
 * ```
 */
export const KitHonoNotFoundHandler =
  <E extends Env = Env>(): NotFoundHandler<E> =>
  (c: Context<E>): Response =>
    sendSerializedError(
      c,
      serializeKitError(new NotFoundError(undefined, undefined, c.req.path), {
        handleUnknownErrors: true,
      }),
    );
