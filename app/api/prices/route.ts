import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const apiKey = process.env.PRICELABS_API_KEY;
  const listingId = process.env.PRICELABS_LISTING_ID;

  if (!apiKey || !listingId) {
    return NextResponse.json({ error: "PriceLabs not configured" }, { status: 503 });
  }

  const { searchParams } = new URL(req.url);
  const startDate = searchParams.get("start");
  const endDate = searchParams.get("end");

  if (!startDate || !endDate) {
    return NextResponse.json({ error: "start and end date required" }, { status: 400 });
  }

  try {
    const res = await fetch(
      `https://api.pricelabs.co/v1/listing_prices?listing_id=${listingId}&start_date=${startDate}&end_date=${endDate}`,
      {
        headers: {
          "X-API-Key": apiKey,
          "Content-Type": "application/json",
        },
      }
    );

    if (!res.ok) {
      throw new Error(`PriceLabs returned ${res.status}`);
    }

    const data = await res.json();
    return NextResponse.json(data, { headers: { "Cache-Control": "s-maxage=3600" } });
  } catch (err) {
    console.error("prices error:", err);
    return NextResponse.json({ error: "Failed to fetch prices" }, { status: 500 });
  }
}
