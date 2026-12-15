import type { Context } from "hono";
import type { IKitHonoMiddlewareOptions } from "../interfaces";

/**
 * Logs an error as the `log` option asks: with `console.error` for `true`, with
 * the given function for a function, and not at all otherwise.
 *
 * @param {unknown} error - The error the handler received.
 * @param {Context} c - The Hono context.
 * @param {IKitHonoMiddlewareOptions["log"]} log - The `log` option.
 * @returns {void} Does not return a value.
 */
export const logError = (
  error: unknown,
  c: Context,
  log: IKitHonoMiddlewareOptions["log"],
): void => {
  if (typeof log === "function") {
    log(error, c);
  } else if (log) {
    console.error(error);
  }
};
