import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export const runtime = "nodejs";

/**
 * POST /api/upload  (multipart/form-data, field "file")
 * Signed-in users only. The ImgBB key lives in IMGBB_API_KEY (server only) and is never sent to the browser.
 */
export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if ((session.user as { isBlocked?: boolean }).isBlocked) return NextResponse.json({ message: "Your account is blocked" }, { status: 403 });
  if (!process.env.IMGBB_API_KEY) return NextResponse.json({ message: "Image upload is not configured" }, { status: 500 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ message: "No image file provided" }, { status: 400 });
  if (!file.type.startsWith("image/")) return NextResponse.json({ message: "Only image files are allowed" }, { status: 400 });
  if (file.size > 4 * 1024 * 1024) return NextResponse.json({ message: "Image must be smaller than 4 MB" }, { status: 400 });

  const body = new FormData();
  body.append("image", Buffer.from(await file.arrayBuffer()).toString("base64"));

  try {
    const res = await fetch(`https://api.imgbb.com/1/upload?key=${process.env.IMGBB_API_KEY}`, { method: "POST", body });
    const json = await res.json();
    if (!res.ok || !json?.success) return NextResponse.json({ message: json?.error?.message || "ImgBB upload failed" }, { status: 502 });
    return NextResponse.json({ url: json.data.url as string });
  } catch {
    return NextResponse.json({ message: "Could not reach the image host. Try again." }, { status: 502 });
  }
}
