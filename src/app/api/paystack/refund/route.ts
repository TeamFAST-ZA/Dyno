import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { references } = await req.json();
    const secretKey = process.env.PAYSTACK_SECRET_KEY;

    if (!secretKey) {
      return NextResponse.json({ error: "PAYSTACK_SECRET_KEY is missing on the server." }, { status: 500 });
    }

    const uniqueRefs: string[] = Array.from(new Set((references || []).filter(Boolean)));
    const refundedRefs: string[] = [];
    const failedRefs: { reference: string; reason: string }[] = [];

    for (const ref of uniqueRefs) {
      const res = await fetch("https://paystack.co", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ transaction: ref }),
      });

      const data = await res.json();
      if (data.status) {
        refundedRefs.push(ref);
      } else {
        failedRefs.push({ reference: ref, reason: data.message || "Refund declined by Paystack" });
      }
    }

    return NextResponse.json({ refundedRefs, failedRefs });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Refund request failed" }, { status: 500 });
  }
}
