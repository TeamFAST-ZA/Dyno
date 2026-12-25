import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { email, amountZar, reference, callbackUrl, metadata } = await req.json();
    const secretKey = process.env.PAYSTACK_SECRET_KEY;

    if (!secretKey) {
      return NextResponse.json({ error: "PAYSTACK_SECRET_KEY is not configured on the server." }, { status: 500 });
    }

    const res = await fetch("https://paystack.co", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        amount: Math.round(Number(amountZar) * 100), // Paystack expects kobo/cents
        currency: "ZAR",
        reference,
        callback_url: callbackUrl,
        metadata,
      }),
    });

    const data = await res.json();
    if (!data.status) {
      return NextResponse.json({ error: data.message || "Paystack initialization failed" }, { status: 400 });
    }

    return NextResponse.json({ authorization_url: data.data.authorization_url, reference: data.data.reference });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}
