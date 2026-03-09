import { NextRequest, NextResponse } from "next/server";
import ical from "node-ical";

export async function GET(req: NextRequest) {
  const icalUrl = process.env.ICAL_URL;
  if (!icalUrl) {
    return NextResponse.json({ error: "ICAL_URL not configured" }, { status: 503 });
  }

  try {
    const events = await ical.async.fromURL(icalUrl);
    const blockedRanges: { start: string; end: string }[] = [];

    for (const event of Object.values(events)) {
      if (!event) continue;
      if (event.type === "VEVENT" && event.start && event.end) {
        blockedRanges.push({
          start: (event.start as Date).toISOString().split("T")[0],
          end: (event.end as Date).toISOString().split("T")[0],
        });
      }
    }

    return NextResponse.json({ blockedRanges }, { headers: { "Cache-Control": "s-maxage=300" } });
  } catch (err) {
    console.error("availability error:", err);
    return NextResponse.json({ error: "Failed to fetch availability" }, { status: 500 });
  }
}
