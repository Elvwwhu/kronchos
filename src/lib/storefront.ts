import { readFile } from "node:fs/promises";
import path from "node:path";
import { pages, siteOrigin } from "./site";

export async function storefrontDocument(name: keyof typeof pages) {
  if (!Object.hasOwn(pages, name)) return new Response(null, { status: 404 });
  const origin = siteOrigin();
  const canonical = origin ? origin + pages[name] : null;
  const metadata = canonical
    ? `<link rel="canonical" href="${canonical}">
    <meta property="og:url" content="${canonical}">
    <meta property="og:image" content="${origin}/media/editorial/coleccion-empaques-1440.webp">`
    : '<meta name="robots" content="noindex, nofollow">';
  const html = name === "index.html"
    ? await readFile(path.join(process.cwd(), "index.html"), "utf8")
    : await readFile(path.join(process.cwd(), "quienes-somos.html"), "utf8");
  const body = html.replaceAll("./public/", "/")
    .replaceAll('href="./index.html', 'href="/')
    .replaceAll('href="./quienes-somos.html', 'href="/quienes-somos')
    .replace("</head>", metadata + "\n  </head>");
  return new Response(body, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-cache",
      ...(!origin && { "X-Robots-Tag": "noindex, nofollow" }),
    },
  });
}
