import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export const runtime = "nodejs";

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

  const imageB64 = Buffer.from(await file.arrayBuffer()).toString("base64");

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const body = new FormData();
      body.append("image", imageB64);
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${process.env.IMGBB_API_KEY}`, { method: "POST", body });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success) return NextResponse.json({ url: json.data.url as string });
      const msg = String(json?.error?.message || "");
      const maintenance = [100, 111].includes(json?.error?.code) || /maintenance|internal upload error/i.test(msg);
      if (attempt === 3) {
        return NextResponse.json(
          { message: maintenance ? "ImgBB is temporarily down for maintenance. Please wait a few minutes and try again." : msg || "ImgBB upload failed. Please try again." },
          { status: maintenance ? 503 : 502 }
        );
      }
    } catch {
      if (attempt === 3) return NextResponse.json({ message: "Could not reach ImgBB. Please try again." }, { status: 502 });
    }
    await new Promise((r) => setTimeout(r, attempt * 3000));
  }
}
