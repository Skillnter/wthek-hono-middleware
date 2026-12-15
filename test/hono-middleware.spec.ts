/// <reference path="./hono40.d.ts" />
import { Hono as HonoLatest } from "hono";
import { HTTPException as HTTPExceptionLatest } from "hono/http-exception";
import { validator as validatorLatest } from "hono/validator";
import { Hono as Hono40 } from "hono40";
import { HTTPException as HTTPException40 } from "hono40/http-exception";
import { validator as validator40 } from "hono40/validator";
import type { Context, Handler } from "hono";
import {
  BadRequestError,
  KitHttpError,
  KitHttpErrorConfig,
  NotFoundError,
  UnauthorizedError,
} from "http-error-kit";
import { KitGeneralError } from "http-error-kit/generic";
import {
  KitHonoErrorHandler,
  KitHonoMiddleware,
  KitHonoNotFoundHandler,
  type IKitHonoMiddlewareOptions,
} from "../src";
import { fromHttpException, toError } from "../src/utils";

interface IVersion {
  Hono: typeof HonoLatest;
  HTTPException: typeof HTTPExceptionLatest;
  validator: typeof validatorLatest;
}

const versions: [string, IVersion][] = [
  [
    "Hono latest",
    {
      Hono: HonoLatest,
      HTTPException: HTTPExceptionLatest,
      validator: validatorLatest,
    },
  ],
  [
    "Hono 4.0",
    { Hono: Hono40, HTTPException: HTTPException40, validator: validator40 },
  ],
];

describe.each(versions)("%s", (_name, { Hono, HTTPException, validator }) => {
  const build = (route: Handler, options?: IKitHonoMiddlewareOptions) => {
    const app = new Hono();
    KitHonoMiddleware(app, options);
    app.notFound(KitHonoNotFoundHandler());
    app.all("/r", route);
    app.post(
      "/json",
      validator("json", (value) => value),
      (c) => c.json({ ok: true }),
    );
    return app;
  };

  const call = async (app: HonoLatest, path = "/r", init?: RequestInit) => {
    const res = await app.request(path, init);
    const text = await res.text();
    return {
      status: res.status,
      type: res.headers.get("content-type") ?? "",
      headers: res.headers,
      text,
      json: () => JSON.parse(text),
    };
  };

  afterEach(() => {
    KitHttpErrorConfig.resetFormatter();
    jest.restoreAllMocks();
  });

  describe("kit errors", () => {
    it("sends status and JSON body of a KitGeneralError", async () => {
      const res = await call(
        build(() => {
          throw new BadRequestError("Invalid email", { field: "email" });
        }),
      );
      expect(res.status).toBe(400);
      expect(res.type).toMatch(/^application\/json/);
      expect(res.json()).toEqual({
        statusCode: 400,
        message: "Invalid email",
        details: { field: "email" },
      });
    });

    it("sends a KitHttpError with its formatter output", async () => {
      const res = await call(
        build(() => {
          throw new KitHttpError(409, "Taken").setFormatter((s, m) => ({
            code: s,
            error: m,
          }));
        }),
      );
      expect(res.status).toBe(409);
      expect(res.json()).toEqual({ code: 409, error: "Taken" });
    });

    it("sends the error's headers and keeps headers set with c.header()", async () => {
      const app = new Hono();
      KitHonoMiddleware(app);
      app.use(async (c, next) => {
        c.header("Access-Control-Allow-Origin", "*");
        await next();
      });
      app.get("/r", async () => {
        await Promise.resolve();
        throw new UnauthorizedError("Token expired").setHeader(
          "WWW-Authenticate",
          'Bearer realm="api"',
        );
      });
      const res = await call(app);
      expect(res.status).toBe(401);
      expect(res.headers.get("www-authenticate")).toBe('Bearer realm="api"');
      expect(res.headers.get("access-control-allow-origin")).toBe("*");
    });

    it("sends Problem Details as application/problem+json", async () => {
      KitHttpErrorConfig.useProblemDetails();
      const res = await call(
        build(() => {
          throw new NotFoundError("User 42 not found", { userId: "42" });
        }),
      );
      expect(res.status).toBe(404);
      expect(res.type).toMatch(/^application\/problem\+json/);
      expect(res.json()).toMatchObject({
        title: "Not Found",
        status: 404,
        detail: "User 42 not found",
        userId: "42",
      });
    });

    it("keeps a KitGeneralError created directly", async () => {
      const res = await call(
        build(() => {
          throw new KitGeneralError(422, "Unprocessable");
        }),
      );
      expect(res.status).toBe(422);
      expect(res.json()).toMatchObject({ message: "Unprocessable" });
    });

    it("works with app.onError(KitHonoErrorHandler()) alone", async () => {
      const app = new Hono();
      app.onError(KitHonoErrorHandler());
      app.get("/r", () => {
        throw new BadRequestError();
      });
      expect((await call(app)).status).toBe(400);
    });

    it("accepts an app with its own Env", async () => {
      const app = new Hono<{ Variables: { user: string } }>();
      KitHonoMiddleware(app);
      app.notFound(KitHonoNotFoundHandler());
      app.onError(KitHonoErrorHandler<{ Variables: { user: string } }>());
      app.get("/r", (c) => {
        c.set("user", "u1");
        throw new BadRequestError(c.get("user"));
      });
      expect((await call(app as unknown as HonoLatest)).json()).toMatchObject({
        message: "u1",
      });
    });
  });

  describe("unknown errors without handleUnknownErrors", () => {
    it.each([
      ["an Error", new Error("SECRET")],
      ["a string", "SECRET"],
      ["null", null],
      ["an object", { status: 418, message: "SECRET" }],
    ])("answer %s with Hono's 500 text", async (_n, thrown) => {
      const res = await call(
        build(() => {
          throw thrown;
        }),
      );
      expect(res.status).toBe(500);
      expect(res.text).toBe("Internal Server Error");
    });

    it("send an HTTPException's own response", async () => {
      const res = await call(
        build(() => {
          throw new HTTPException(401, { message: "Sign in" });
        }),
      );
      expect(res.status).toBe(401);
      expect(res.text).toBe("Sign in");
    });

    it("keep Hono's 400 for malformed JSON", async () => {
      const res = await call(
        build(() => undefined),
        "/json",
        {
          method: "POST",
          body: "{bad",
          headers: { "content-type": "application/json" },
        },
      );
      expect(res.status).toBe(400);
    });
  });

  describe("unknown errors with handleUnknownErrors", () => {
    const on = { handleUnknownErrors: true };

    it.each([
      ["an Error", new Error("SECRET")],
      ["a string", "SECRET"],
      ["null", null],
      ["an object", { status: 418, message: "SECRET" }],
    ])("mask %s as a 500", async (_n, thrown) => {
      const res = await call(
        build(() => {
          throw thrown;
        }, on),
      );
      expect(res.status).toBe(500);
      expect(res.type).toMatch(/^application\/json/);
      expect(res.json()).toEqual({
        statusCode: 500,
        message: "Internal Server Error",
      });
    });

    it("are masked as Problem Details when that is on", async () => {
      KitHttpErrorConfig.useProblemDetails();
      const res = await call(
        build(() => {
          throw new Error("SECRET");
        }, on),
      );
      expect(res.status).toBe(500);
      expect(res.type).toMatch(/^application\/problem\+json/);
      expect(res.text).not.toContain("SECRET");
    });

    it("keep a 4xx HTTPException's status and message", async () => {
      const res = await call(
        build(() => {
          throw new HTTPException(401, { message: "Sign in" });
        }, on),
      );
      expect(res.status).toBe(401);
      expect(res.json()).toEqual({ statusCode: 401, message: "Sign in" });
    });

    it("give a 4xx HTTPException without a message the status phrase", async () => {
      const res = await call(
        build(() => {
          throw new HTTPException(403);
        }, on),
      );
      expect(res.json()).toEqual({ statusCode: 403, message: "Forbidden" });
    });

    it("keep a 5xx HTTPException's status but not its message", async () => {
      const res = await call(
        build(() => {
          throw new HTTPException(503, { message: "SECRET" });
        }, on),
      );
      expect(res.status).toBe(503);
      expect(res.json()).toEqual({
        statusCode: 503,
        message: "Service Unavailable",
      });
    });

    it("treat an HTTPException with an odd status as 500", async () => {
      const res = await call(
        build(() => {
          throw new HTTPException(302 as 500);
        }, on),
      );
      expect(res.status).toBe(500);
    });

    it("send an HTTPException built with a response as that response", async () => {
      const res = await call(
        build(() => {
          throw new HTTPException(401, {
            res: new Response("custom", {
              status: 401,
              headers: { "WWW-Authenticate": "Basic" },
            }),
          });
        }, on),
      );
      expect(res.status).toBe(401);
      expect(res.text).toBe("custom");
      expect(res.headers.get("www-authenticate")).toBe("Basic");
    });

    it("keep Hono's 400 for malformed JSON, in the kit's format", async () => {
      KitHttpErrorConfig.useProblemDetails();
      const res = await call(
        build(() => undefined, on),
        "/json",
        {
          method: "POST",
          body: "{bad",
          headers: { "content-type": "application/json" },
        },
      );
      expect(res.status).toBe(400);
      expect(res.type).toMatch(/^application\/problem\+json/);
      expect(res.json()).toMatchObject({ status: 400, title: "Bad Request" });
    });
  });

  describe("unknown routes", () => {
    it("answer 404 in the kit's format", async () => {
      const res = await call(
        build(() => undefined),
        "/missing?q=1",
      );
      expect(res.status).toBe(404);
      expect(res.type).toMatch(/^application\/json/);
      expect(res.json()).toEqual({ statusCode: 404, message: "Not Found" });
    });

    it("carry the path, without the query, as the Problem Details instance", async () => {
      KitHttpErrorConfig.useProblemDetails();
      const res = await call(
        build(() => undefined),
        "/missing?q=1",
      );
      expect(res.status).toBe(404);
      expect(res.type).toMatch(/^application\/problem\+json/);
      expect(res.json()).toMatchObject({
        title: "Not Found",
        status: 404,
        instance: "/missing",
      });
    });
  });

  describe("logging", () => {
    it("logs with console.error when log is true", async () => {
      const spy = jest.spyOn(console, "error").mockImplementation(() => {
        /* silenced */
      });
      const error = new BadRequestError();
      await call(
        build(
          () => {
            throw error;
          },
          { log: true },
        ),
      );
      expect(spy).toHaveBeenCalledWith(error);
    });

    it("calls a custom logger with the error and the context", async () => {
      const log = jest.fn();
      const error = new BadRequestError();
      await call(
        build(
          () => {
            throw error;
          },
          { log },
        ),
      );
      expect(log).toHaveBeenCalledWith(
        error,
        expect.objectContaining({ req: expect.anything() }),
      );
    });

    it("does not log by default", async () => {
      const spy = jest.spyOn(console, "error");
      await call(
        build(() => {
          throw new Error("x");
        }),
      );
      expect(spy).not.toHaveBeenCalled();
    });
  });
});

describe("helpers", () => {
  it("toError returns an Error as it is", () => {
    const error = new Error("x");
    expect(toError(error)).toBe(error);
  });

  it("fromHttpException names unregistered codes by class", () => {
    expect(
      fromHttpException(new HTTPExceptionLatest(599 as 500)).toJSON(),
    ).toEqual({ statusCode: 599, message: "Server Error" });
    expect(
      fromHttpException(new HTTPExceptionLatest(499 as 400)).toJSON(),
    ).toEqual({ statusCode: 499, message: "Client Error" });
  });
});

describe("thrown non-Errors", () => {
  it("keep the value as cause, not as the message", async () => {
    const log = jest.fn();
    const app = new HonoLatest();
    KitHonoMiddleware(app, { log });
    app.get("/r", (c: Context) => {
      if (c) throw "SECRET";
      return c;
    });
    await app.request("/r");
    expect(log.mock.calls[0][0]).toMatchObject({
      message: "Non-error thrown",
      cause: "SECRET",
    });
  });
});
