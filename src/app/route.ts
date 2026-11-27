import { storefrontDocument } from "../lib/storefront";
export const dynamic = "force-dynamic";

export async function GET() {
  return storefrontDocument("index.html");
}
