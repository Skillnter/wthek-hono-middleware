import type { Env, Hono, MiddlewareHandler } from "hono";
import type { BlankSchema, Schema } from "hono/types";
import type { IKitHonoMiddlewareOptions } from "../interfaces";
import { toError } from "../utils";
import { KitHonoErrorHandler } from "./kit-hono-error-handler.lib";

/**
 * Registers `KitHonoErrorHandler` as the app's error handler via
 * `app.onError()`, and a middleware that turns thrown values that aren't
 * `Error`s (strings, objects, `null`) into `Error`s: Hono passes only `Error`s
 * to its error handler.
 *
 * Call it before registering routes, so the middleware runs for them.
 *
 * @param {Hono} app - The Hono application instance, with any `Env`.
 * @param {IKitHonoMiddlewareOptions} [options] - Logging and unknown-error handling.
 * @returns {void} Does not return a value.
 *
 * @example
 * ```typescript
 * import { Hono } from "hono";
 * import {
 *   KitHonoMiddleware,
 *   KitHonoNotFoundHandler,
 * } from "@wthek/hono-middleware";
 *
 * const app = new Hono<{ Bindings: { DB: D1Database } }>();
 * KitHonoMiddleware(app, { handleUnknownErrors: true });
 * app.notFound(KitHonoNotFoundHandler());
 * ```
 */
export const KitHonoMiddleware = <
  E extends Env = Env,
  S extends Schema = BlankSchema,
  BasePath extends string = "/",
>(
  app: Hono<E, S, BasePath>,
  options?: IKitHonoMiddlewareOptions,
): void => {
  const wrapNonErrors: MiddlewareHandler<E> = async (_c, next) => {
    try {
      await next();
    } catch (error) {
      throw toError(error);
    }
  };
  app.use(wrapNonErrors);
  app.onError(KitHonoErrorHandler<E>(options));
};
