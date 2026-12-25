import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const reference = searchParams.get("reference");
    const secretKey = process.env.PAYSTACK_SECRET_KEY;

    if (!reference || !secretKey) {
      return NextResponse.json({ error: "Missing reference or Paystack key" }, { status: 400 });
    }

    const res = await fetch(`https://paystack.co{encodeURIComponent(reference)}`, {
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
    });

    const data = await res.json();
    if (!data.status || data.data?.status !== "success") {
      return NextResponse.json({ verified: false, message: data.message || "Payment not completed" });
    }

    return NextResponse.json({
      verified: true,
      reference: data.data.reference,
      amountZar: Number(data.data.amount) / 100,
      entryIds: data.data.metadata?.entry_ids || [],
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Verification failed" }, { status: 500 });
  }
}
