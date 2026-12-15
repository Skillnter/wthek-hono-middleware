import type { Context, Env, ErrorHandler } from "hono";
import { serializeKitError } from "http-error-kit";
import type { IKitHonoMiddlewareOptions } from "../interfaces";
import {
  fromHttpException,
  isHttpException,
  logError,
  sendSerializedError,
} from "../utils";

/**
 * Returns a Hono error handler for `http-error-kit`. Kit errors are sent with
 * their status, headers, content type and body (Problem Details when
 * `KitHttpErrorConfig.useProblemDetails()` is on). Errors from either build of
 * the kit (ES module or CommonJS) are recognised.
 *
 * Use it with `app.onError()`; `KitHonoMiddleware(app)` registers it and also
 * makes thrown non-`Error` values reach it.
 *
 * @param {IKitHonoMiddlewareOptions} [options] - Logging and unknown-error handling.
 * @returns {ErrorHandler} The Hono error handler.
 *
 * @example
 * ```typescript
 * import { Hono } from "hono";
 * import { KitHonoErrorHandler } from "@wthek/hono-middleware";
 *
 * const app = new Hono();
 * app.onError(KitHonoErrorHandler({ handleUnknownErrors: true }));
 * ```
 */
export const KitHonoErrorHandler = <E extends Env = Env>(
  options?: IKitHonoMiddlewareOptions,
): ErrorHandler<E> => {
  const { log = false, handleUnknownErrors = false } = options ?? {};

  return (error: unknown, c: Context<E>): Response => {
    logError(error, c, log);

    const kitResponse = serializeKitError(error);
    if (kitResponse) {
      return sendSerializedError(c, kitResponse);
    }

    // An HTTPException built with a response is sent as that response, as
    // Hono's default handler does.
    if (isHttpException(error) && (!handleUnknownErrors || error.res)) {
      const res = error.getResponse();
      return c.newResponse(res.body, res);
    }

    if (!handleUnknownErrors) {
      return c.text("Internal Server Error", 500);
    }

    return sendSerializedError(
      c,
      serializeKitError(
        isHttpException(error) ? fromHttpException(error) : error,
        { handleUnknownErrors: true },
      ),
    );
  };
};
