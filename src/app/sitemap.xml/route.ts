import { pages, siteOrigin } from "../../lib/site";
export const dynamic = "force-dynamic";

export function GET() {
  const origin = siteOrigin();
  const urls = origin ? Object.values(pages).map(route =>
    `  <url><loc>${origin}${route}</loc></url>`).join("\n") : "";
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
