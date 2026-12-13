import bwipjs from "bwip-js";
import { getSession } from "@/lib/auth";

export async function GET(req: Request) {
  if (!(await getSession())) return new Response("Unauthorized", { status: 401 });
  const text = new URL(req.url).searchParams.get("text")?.trim() ?? "";
  if (!/^[A-Za-z0-9_-]{3,40}$/.test(text)) return new Response("Invalid barcode", { status: 400 });

  const svg = bwipjs.toSVG({
    bcid: "code128",
    text,
    scale: 2,
    height: 12,
    includetext: true,
    textxalign: "center",
  });
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "private, max-age=3600" } });
}
