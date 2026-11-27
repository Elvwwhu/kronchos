import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kronchos · Chochos tostados",
  description:
    "Descubre los chochos dulces crocantes de Kronchos y elige tus bolsas.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
