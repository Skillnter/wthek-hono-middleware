// Hono 4.0 is installed under the "hono40" aliases; for these tests its API
// matches the "hono" typings.
declare module "hono40" {
  export { Hono } from "hono";
}
declare module "hono40/http-exception" {
  export { HTTPException } from "hono/http-exception";
}
declare module "hono40/validator" {
  export { validator } from "hono/validator";
}
declare module "hono40/body-limit" {
  export { bodyLimit } from "hono/body-limit";
}
