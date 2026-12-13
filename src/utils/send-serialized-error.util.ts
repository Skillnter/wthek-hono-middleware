import type { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import type { ISerializedKitError } from "http-error-kit";

/**
 * Builds the response `serializeKitError` describes: its status, headers,
 * content type (`application/problem+json` under Problem Details) and JSON
 * body. Headers set earlier with `c.header()` (CORS, for example) are kept.
 *
 * @param {Context} c - The Hono context.
 * @param {ISerializedKitError} out - The serialized error.
 * @returns {Response} The response.
 */
export const sendSerializedError = (
  c: Context,
  out: ISerializedKitError,
): Response =>
  c.body(JSON.stringify(out.body), out.status as ContentfulStatusCode, {
    ...out.headers,
    "Content-Type": out.contentType,
  });
