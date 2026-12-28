import { siteOrigin } from "../../lib/site";
export const dynamic = "force-dynamic";

export function GET() {
  const origin = siteOrigin();
  return new Response(origin
    ? "User-agent: *\nAllow: /\nSitemap: " + origin + "/sitemap.xml\n"
    : "User-agent: *\nDisallow: /\n",
    { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
