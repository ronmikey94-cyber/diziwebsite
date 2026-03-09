import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const config = { api: { bodyParser: false } };

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll("files") as File[];

    if (!files.length) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

    const urls: string[] = [];

    for (const file of files) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      // Sanitize filename and make unique
      const ext = path.extname(file.name).toLowerCase() || ".jpg";
      const base = path.basename(file.name, ext).replace(/[^a-z0-9]/gi, "-").toLowerCase();
      const filename = `${base}-${Date.now()}${ext}`;
      const dest = path.join(uploadsDir, filename);

      fs.writeFileSync(dest, buffer);
      urls.push(`/uploads/${filename}`);
    }

    return NextResponse.json({ urls });
  } catch (err) {
    console.error("upload error:", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
