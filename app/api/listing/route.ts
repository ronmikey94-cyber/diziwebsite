import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import type { ListingData } from "@/types/listing";

const FILE = path.join(process.cwd(), "data", "listing.json");

export async function GET() {
  try {
    if (!fs.existsSync(FILE)) return NextResponse.json(null);
    const data = JSON.parse(fs.readFileSync(FILE, "utf-8"));
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(null);
  }
}

export async function POST(req: NextRequest) {
  try {
    const data: ListingData = await req.json();
    const dir = path.dirname(FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(data, null, 2), "utf-8");
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("listing save error:", err);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}
