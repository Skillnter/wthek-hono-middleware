import { KitHttpError } from "http-error-kit";
import { getStatusDescription } from "http-response-status-code";

/**
 * The parts of Hono's `HTTPException` this package uses.
 */
interface IHttpExceptionLike extends Error {
  status?: unknown;
  res?: unknown;
  getResponse: () => Response;
}

/**
 * Whether a value is a Hono `HTTPException`, recognised as Hono's own default
 * error handler does: by its `getResponse()` method.
 *
 * @param {unknown} error - The thrown value.
 * @returns {boolean} `true` for an `HTTPException`.
 */
export const isHttpException = (error: unknown): error is IHttpExceptionLike =>
  error instanceof Error &&
  typeof (error as Partial<IHttpExceptionLike>).getResponse === "function";

/**
 * Turns an `HTTPException` without a `res` into a kit error with the same
 * status (500 if it isn't a 4xx or 5xx code). A 4xx keeps its message, as it
 * is meant for the client; a 5xx gets the status phrase.
 *
 * @param {IHttpExceptionLike} error - The exception.
 * @returns {KitHttpError} The kit error.
 */
export const fromHttpException = (error: IHttpExceptionLike): KitHttpError => {
  const status =
    typeof error.status === "number" &&
    Number.isInteger(error.status) &&
    error.status >= 400 &&
    error.status <= 599
      ? error.status
      : 500;
  const message =
    status < 500 && error.message !== ""
      ? error.message
      : (getStatusDescription(status) ??
        (status < 500 ? "Client Error" : "Server Error"));
  return new KitHttpError(status, message);
};
