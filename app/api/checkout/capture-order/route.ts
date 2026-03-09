import { NextRequest, NextResponse } from "next/server";

async function getPayPalAccessToken(): Promise<string> {
  const clientId = process.env.PAYPAL_CLIENT_ID!;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET!;
  const base = process.env.PAYPAL_BASE_URL ?? "https://api-m.sandbox.paypal.com";

  const res = await fetch(`${base}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
    },
    body: "grant_type=client_credentials",
  });

  const data = await res.json();
  return data.access_token;
}

export async function POST(req: NextRequest) {
  const { orderID } = await req.json();
  if (!orderID) {
    return NextResponse.json({ error: "orderID required" }, { status: 400 });
  }

  try {
    const accessToken = await getPayPalAccessToken();
    const base = process.env.PAYPAL_BASE_URL ?? "https://api-m.sandbox.paypal.com";

    const res = await fetch(`${base}/v2/checkout/orders/${orderID}/capture`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const data = await res.json();

    if (data.status === "COMPLETED") {
      return NextResponse.json({ success: true, details: data });
    }

    return NextResponse.json({ error: "Capture failed", details: data }, { status: 400 });
  } catch (err) {
    console.error("capture-order error:", err);
    return NextResponse.json({ error: "Failed to capture order" }, { status: 500 });
  }
}
