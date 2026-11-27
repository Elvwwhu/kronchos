import { readFile } from "node:fs/promises";
import path from "node:path";

// The portable pages share the same source as the Next.js storefront.
export async function storefrontDocument(
  name: "index.html" | "quienes-somos.html",
) {
  const html =
    name === "index.html"
      ? await readFile(path.join(process.cwd(), "index.html"), "utf8")
      : await readFile(path.join(process.cwd(), "quienes-somos.html"), "utf8");
  return new Response(html.replaceAll("./public/", "/"), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
