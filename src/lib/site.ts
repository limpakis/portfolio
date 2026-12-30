/** Public origin of the site. Set NEXT_PUBLIC_SITE_URL on the host (e.g. the Vercel URL); local builds fall back to localhost. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
