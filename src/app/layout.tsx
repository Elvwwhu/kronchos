import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kronchos · Chochos tostados",
  description:
    "Elige entre los cuatro sabores de chochos tostados de PROCEGRAM.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-EC">
      <body>{children}</body>
    </html>
  );
}
