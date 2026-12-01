import "server-only";

/** The site's own address, for links inside emails. Never taken from the request's Host header in production: an
    attacker could otherwise ask for a login link for someone else with a fake Host and get the link pointed at their own site.
    Set APP_URL (e.g. https://intranet.company.com); on Vercel the production address is used when APP_URL is missing. */
export function siteOrigin(req: Request): string {
  const configured = process.env.APP_URL?.trim().replace(/\/+$/, "");
  if (configured) return configured;
  if (process.env.NODE_ENV === "production") {
    const v = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
    if (v) return `https://${v}`;
    throw new Error("APP_URL is not set");
  }
  return new URL(req.url).origin;
}
