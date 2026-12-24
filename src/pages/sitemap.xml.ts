import type { APIRoute } from "astro";
import { royalSitemapXml } from "../seo/royal-policy.ts";
import { getCurrentEnvironmentContract } from "../safety/runtime.ts";

/**
 * robots.txt advertises /sitemap.xml; this route makes that promise true.
 * Only reviewed "index, follow" routes are listed, and non-production
 * builds publish an empty urlset so previews never leak into search.
 */
export const GET: APIRoute = () =>
  new Response(royalSitemapXml(getCurrentEnvironmentContract().isProduction), {
    headers: { "content-type": "application/xml; charset=utf-8" },
  });
