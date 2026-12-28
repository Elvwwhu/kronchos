export const pages = {
  "index.html": "/",
  "quienes-somos.html": "/quienes-somos",
} as const;

// Only an explicitly configured HTTPS origin enables indexing.
export function siteOrigin() {
  const value = process.env.SITE_URL?.trim();
  if (!value) return null;
  const url = new URL(value);
  if (url.protocol !== "https:" || url.origin !== value.replace(/\/$/, "")) {
    throw new Error("SITE_URL debe ser un origen HTTPS sin ruta, parámetros ni credenciales.");
  }
  return url.origin;
}
