import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

const ALLOWED_TAGS = new Set(["site-theme"]);

/**
 * Protected on-demand revalidation endpoint called by the API server when an
 * admin updates the website colour theme, so switches appear within seconds.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json(
      { ok: false, error: "REVALIDATE_SECRET is not configured." },
      { status: 503 }
    );
  }

  const headerSecret =
    req.headers.get("x-revalidate-secret") ||
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
    "";

  if (!headerSecret || headerSecret !== secret) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let body: { tag?: string } = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const tag = typeof body.tag === "string" ? body.tag.trim() : "site-theme";
  if (!ALLOWED_TAGS.has(tag)) {
    return NextResponse.json({ ok: false, error: "Invalid tag" }, { status: 400 });
  }

  revalidateTag(tag, { expire: 0 });
  revalidatePath("/", "layout");

  return NextResponse.json({ ok: true, revalidated: tag, at: Date.now() });
}
