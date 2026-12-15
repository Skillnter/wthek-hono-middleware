# Official @wthek Extension – Hono Middleware for `http-error-kit`

**Seamless Hono Error Handling with @wthek**

_Built for applications powered by [http-error-kit][http-error-kit], this middleware sends every `http-error-kit` error in Hono with its status code, headers and body, as JSON or RFC 9457 Problem Details._

> 💡 What the HEK?! Need a hassle-free way to manage error responses for `http-error-kit` errors in Hono? `@wthek/hono-middleware` has got you covered!

<!-- Package, Size & License -->

[![npm version](https://img.shields.io/npm/v/%40wthek%2Fhono-middleware?color=brightgreen)](https://www.npmjs.com/package/@wthek/hono-middleware)
![npm](https://img.shields.io/npm/dy/%40wthek%2Fhono-middleware)
[![Bundle Size](https://img.shields.io/bundlejs/size/@wthek/hono-middleware)](https://bundlejs.com/?q=@wthek/hono-middleware)
[![Dependencies](https://img.shields.io/badge/dependencies-1-brightgreen.svg)](https://www.npmjs.com/package/@wthek/hono-middleware)
[![GitHub license](https://img.shields.io/github/license/skillnter/wthek-hono-middleware?color=brightgreen)](LICENSE)<!-- Package, Size & License --><!-- CI, Quality & Security -->
![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/skillnter/wthek-hono-middleware/main.yml)
[![Codacy Badge](https://app.codacy.com/project/badge/Grade/453f3cdfa02749c9b4c506dbbf5e103a)](https://app.codacy.com/gh/Skillnter/wthek-hono-middleware/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_grade)
[![Codacy Badge](https://app.codacy.com/project/badge/Coverage/453f3cdfa02749c9b4c506dbbf5e103a)](https://app.codacy.com/gh/Skillnter/wthek-hono-middleware/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_coverage)
[![Socket Badge](https://socket.dev/api/badge/npm/package/@wthek/hono-middleware/)](https://socket.dev/npm/package/@wthek/hono-middleware/overview/)
[![Known Vulnerabilities](https://snyk.io/test/npm/@wthek/hono-middleware/badge.svg)](https://snyk.io/test/npm/@wthek/hono-middleware)
[![GitHub Issues](https://img.shields.io/github/issues/Skillnter/wthek-hono-middleware)](https://github.com/Skillnter/wthek-hono-middleware/issues)<!-- CI, Quality & Security -->
---

<!-- Runtimes & Compatibility -->

![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-000000?logo=bun&logoColor=white)
![Deno](https://img.shields.io/badge/Deno-000000?logo=deno&logoColor=white)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare%20Workers-F38020?logo=cloudflareworkers&logoColor=white)
![Web Standards](https://img.shields.io/badge/Web%20Standards-Fetch%20API-0284c7)
![Node Agnostic](https://img.shields.io/badge/Runtime-Node--Agnostic-22c55e)<!-- Runtimes & Compatibility --><!-- Specs, Types & Docs -->
![NPM Type Definitions](https://img.shields.io/npm/types/%40wthek%2Fhono-middleware)
![RFC 9457](https://img.shields.io/badge/RFC%209457-Problem%20Details-6366f1)
[![Docs](https://img.shields.io/badge/Docs-wthek.dev-0ea5e9)](https://skillnter.github.io/wthek-dev/)<!-- Specs, Types & Docs --><!-- Sponsorship & Funding -->
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-121013?logo=github&logoColor=white)](https://skillnter.github.io/wthek-hono-middleware/)
[![Github Sponsors](https://img.shields.io/badge/GitHub%20Sponsors-30363D?&logo=GitHub-Sponsors&logoColor=EA4AAA)](https://github.com/sponsors/Skillnter)
[![Open Collective](https://img.shields.io/badge/Open%20Collective-3385FF?logo=open-collective&logoColor=white)](https://opencollective.com/skillnter)
[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?&logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/skillnter)
[![Patreon](https://img.shields.io/badge/Patreon-F96854?logo=patreon&logoColor=white)](https://www.patreon.com/skillnter)
[![PayPal](https://img.shields.io/badge/PayPal-003087?logo=paypal&logoColor=fff)](https://www.paypal.me/skillnte)<!-- Sponsorship & Funding -->

## Features

- **Official `http-error-kit` Extension** – The recommended error-handling middleware for Hono apps.
- **Status, headers and body** – Sends the error's status code, its headers (`WWW-Authenticate`, `Allow`, `Retry-After`) and its body. Headers set earlier with `c.header()` (CORS) are kept.
- **Problem Details** – With `KitHttpErrorConfig.useProblemDetails()`, responses are RFC 9457 Problem Details sent as `application/problem+json`.
- **`HTTPException` aware** – Hono's `HTTPException` keeps its status, also in the kit's format.
- **Nothing leaks** – Unknown errors become a 500 with only the status phrase, with or without `handleUnknownErrors`, including thrown strings, objects and `null`.
- **Unknown routes** – `KitHonoNotFoundHandler()` answers them with a 404 in the same format.
- **Typed for your app** – Works with `Hono<{ Bindings, Variables }>`.
- **Configurable Logging** – Console logging or your own logger callback (Pino, Winston).
- **Multi-Runtime Support** – Node.js, Cloudflare Workers, Deno and Bun; ES modules and CommonJS.

## Table of Content

- [Installation](#installation)
- [Usage](#usage)
- [Options](#options)
- [Responses](#responses)
- [Migrating from 1.x](#migrating-from-1x)
- [AI Agent Integration](#ai-agent-integration)
- [Explore More WTHek Extensions](#explore-more-wthek-extensions)
- [People](#people)
- [Donations](#donations)
- [License](#license)

## Installation

```console
npm install @wthek/hono-middleware http-error-kit
```

> **Peer dependencies:** `hono` 4.x, and `http-error-kit` 2.x installed next to this package, as above. Your app and this package then share one copy of the kit, including its formatter configuration.

## Usage

### 1. Global Setup (`KitHonoMiddleware`)

Call `KitHonoMiddleware(app)` before registering routes, and register `KitHonoNotFoundHandler()` with `app.notFound()`.

```typescript
import { Hono } from "hono";
import {
  KitHonoMiddleware,
  KitHonoNotFoundHandler,
} from "@wthek/hono-middleware";
import { NotFoundError } from "http-error-kit";

const app = new Hono<{ Bindings: { DB: D1Database } }>();

// Error handler, before the routes
KitHonoMiddleware(app, {
  log: true,
  handleUnknownErrors: true,
});

// Unknown routes
app.notFound(KitHonoNotFoundHandler());

app.get("/users/:id", (c) => {
  throw new NotFoundError("User Not Found", { id: c.req.param("id") });
});

export default app;
```

`KitHonoMiddleware(app)` registers the error handler with `app.onError()`, and a middleware that turns thrown values that aren't `Error`s (strings, objects, `null`) into `Error`s. Hono passes only `Error`s to its error handler; without that middleware, such a throw fails the request outside it.

`KitHonoNotFoundHandler()` is optional. Without it, Hono answers unknown routes with the text "404 Not Found".

### 2. Standalone Handler (`KitHonoErrorHandler`)

```typescript
import { Hono } from "hono";
import { KitHonoErrorHandler } from "@wthek/hono-middleware";

const app = new Hono();

app.onError(
  KitHonoErrorHandler({
    log: (err, c) =>
      console.error(`Error on ${c.req.method} ${c.req.path}:`, err),
    handleUnknownErrors: true,
  }),
);
```

With `app.onError()` alone, thrown values that aren't `Error`s don't reach the handler; use `KitHonoMiddleware(app)` to cover them.

## Options

| Option                | Type                                                | Default | Description                                                                                                                                                                                                                                                                                                                               |
| --------------------- | --------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `log`                 | `boolean \| ((error: unknown, c: Context) => void)` | `false` | When `true`, logs via `console.error`. When a function is provided, receives `(error, c)` for custom logging.                                                                                                                                                                                                                             |
| `handleUnknownErrors` | `boolean`                                           | `false` | When `true`, errors that aren't kit errors are answered in the kit's format: an `HTTPException` keeps its status (and its message when 4xx), anything else becomes a 500 with only the status phrase. When `false`, they get Hono's default answers: an `HTTPException` its own response, anything else the text "Internal Server Error". |

### Custom Formatting with `KitHttpErrorConfig`

```typescript
import { KitHttpErrorConfig } from "http-error-kit";

KitHttpErrorConfig.configureFormatter(
  (statusCode, message, details, ...args) => ({
    status: statusCode,
    error: message,
    details,
    timestamp: new Date().toISOString(),
  }),
);
```

## Responses

Kit errors are sent as `serializeKitError()` from `http-error-kit` returns them:

- **Status:** the error's status code.
- **Headers:** headers set on the error with `setHeader()` or `setHeaders()`, such as `WWW-Authenticate`, `Allow` or `Retry-After`.
- **Content type:** `application/problem+json` for Problem Details, otherwise `application/json`.
- **Body:** the error's JSON body.

```typescript
// Default
throw new NotFoundError("User not found");
// 404, application/json
// { "statusCode": 404, "message": "User not found" }

// With KitHttpErrorConfig.useProblemDetails()
throw new NotFoundError("User not found", { userId: "42" });
// 404, application/problem+json
// { "type": "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.5",
//   "title": "Not Found", "status": 404, "detail": "User not found", "userId": "42" }
```

**Errors that aren't kit errors**

| Error                                                 | `handleUnknownErrors: true`                                    | `handleUnknownErrors: false`             |
| ----------------------------------------------------- | -------------------------------------------------------------- | ---------------------------------------- |
| `HTTPException` 4xx (validator: malformed JSON, auth) | Kit format, status and message kept                            | Hono's response: status, message as text |
| `HTTPException` 5xx                                   | Kit format, status kept, message replaced by the status phrase | Hono's response: status, message as text |
| `HTTPException` built with `res` (e.g. `bodyLimit`)   | That response                                                  | That response                            |
| Anything else (`Error`, strings, objects, `null`)     | Kit format, 500, "Internal Server Error"                       | 500, text "Internal Server Error"        |

`bodyLimit()` throws an `HTTPException` with its own text response. To answer it in the kit's format, pass `onError: () => { throw new ContentTooLargeError(); }` to `bodyLimit()`.

Unknown routes get a `NotFoundError` with the request path (without the query string) as the Problem Details `instance`.

## Migrating from 1.x

- **Content type:** Problem Details responses are sent as `application/problem+json` (1.x: `application/json`).
- **Headers:** headers set on an error with `setHeader()` are now sent (1.x dropped them).
- **Unknown errors without `handleUnknownErrors`:** the response is the text "Internal Server Error". 1.x sent the error's message, which could expose internal details.
- **`HTTPException`:** keeps its status. 1.x answered every `HTTPException` with 500 (its message as text, or the kit's 500 with `handleUnknownErrors`).
- **Thrown strings, objects and `null`** reach the error handler when it is registered with `KitHonoMiddleware(app)`. In 1.x they failed the request outside it.
- **Types:** `KitHonoMiddleware`, `KitHonoErrorHandler` and `KitHonoNotFoundHandler` accept apps with their own `Env` (`Hono<{ Bindings, Variables }>`).
- **New:** `KitHonoNotFoundHandler()` for unknown routes.
- **Order:** call `KitHonoMiddleware(app)` before registering routes, so its middleware runs for them.
- Requires `http-error-kit` 2.x.

## AI Agent Integration

When building with AI coding assistants (Claude Code, Cursor, GitHub Copilot, Antigravity, Devin), add the following directive to your project's `.cursorrules`, `.github/copilot-instructions.md`, or system prompt:

```markdown
### Hono Error Handling Rule

- Always throw semantic error classes from `http-error-kit` (e.g., `BadRequestError`, `NotFoundError`, `UnauthorizedError`) inside Hono route handlers.
- In Hono setup, before the routes: `KitHonoMiddleware(app, { handleUnknownErrors: true })` and `app.notFound(KitHonoNotFoundHandler())`.
- For scoped sub-routers or custom onError flows, use `app.onError(KitHonoErrorHandler({ handleUnknownErrors: true }))`.
```

## Explore More WTHek Extensions

The WTHek ecosystem continues to grow with new extensions to simplify error handling across various frameworks and libraries. Stay updated with the latest tools that integrate seamlessly with `http-error-kit`.

**Check out the documentation hub & official extensions**: [WTHek Docs](https://skillnter.github.io/wthek-dev/) | [Official Extensions List](https://github.com/Skillnter/http-error-kit/wiki/Official-Extensions-List)

## People

The original author of the project is [Himanshu Bansal][skillnter]

## Sponsorship & Support

`@wthek/hono-middleware` is free and open source. If it saves you time, here is how you can support its development.

### For companies

- **Sponsor the project:** [GitHub Sponsors](https://github.com/sponsors/Skillnter). Company sponsors get their logo in this README.
- **Enterprise support:** available as part of the [Tidelift Subscription](https://tidelift.com/funding/github/npm/@wthek/hono-middleware). Tidelift gives you commercial support and maintenance for the open-source dependencies you use, and pays the maintainers of the exact packages you depend on.

### For individuals

- [GitHub Sponsors](https://github.com/sponsors/Skillnter)
- [Buy Me A Coffee](https://www.buymeacoffee.com/skillnter)
- [PayPal](https://www.paypal.me/skillnte)
- [Patreon](https://www.patreon.com/skillnter)
- [Open Collective](https://opencollective.com/skillnter)

You can also use the following:

![BTC: bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf](https://img.shields.io/badge/BTC-bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf-brightgreen)

![ETH: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/ETH-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

![BNB: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/BNB-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

## License

`@wthek/hono-middleware` project is open-sourced software licensed under the [MIT license](LICENSE) by [Himanshu Bansal][skillnter].

[skillnter]: https://github.com/Skillnter/
[http-error-kit]: https://www.npmjs.com/package/http-error-kit
