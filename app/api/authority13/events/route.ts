import { NextRequest, NextResponse } from "next/server";
import { sendAuthority13Event } from "@/lib/authority13/client";

const ALLOWED_EVENTS = new Set([
  "auction_ended",
  "new_vehicle_listed",
  "bid_placed",
  "dealer_registered",
]);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const eventType = typeof body.eventType === "string" ? body.eventType : "";
    const payload = body.payload && typeof body.payload === "object" ? body.payload : {};

    if (!ALLOWED_EVENTS.has(eventType)) {
      return NextResponse.json({ ok: false, error: "Unsupported eventType" }, { status: 400 });
    }

    await sendAuthority13Event(eventType, payload, "autobid");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[Authority13] local bridge failed", error);
    return NextResponse.json({ ok: true, warning: "event_not_forwarded" });
  }
}
