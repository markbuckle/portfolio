/* Cloudflare Pages Function — GET /api/config.
   Public settings for the browser, read from the environment (.dev.vars
   locally, the project's variables in production) instead of the source.
   The Turnstile site key is public by design; its secret stays in contact.js. */
export const onRequestGet = ({ env }) =>
  Response.json({ turnstileSiteKey: env.TURNSTILE_SITE_KEY ?? null });
