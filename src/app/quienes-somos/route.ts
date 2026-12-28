import { storefrontDocument } from "../../lib/storefront";
export const dynamic = "force-dynamic";

export function GET() {
  return storefrontDocument("quienes-somos.html");
}
