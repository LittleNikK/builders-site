import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  ACADEMY_PLUS_PRICE,
  annualPrice,
} from "@/features/academy-plus/academyPlus.data";
import { forwardOrStore } from "@/lib/server/forwardOrStore";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[0-9\s()-]{7,20}$/;
const s = (v: unknown, max = 200) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

/**
 * Academy+ membership signup with manual payment. Saved as
 * `payment_pending_verification`; the MST team verifies the UTR and emails
 * the membership. Backend endpoint: POST /api/academy-plus/memberships.
 */
export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const record = {
    id: randomUUID(),
    name: s(body.name, 120),
    email: s(body.email, 160).toLowerCase(),
    phone: s(body.phone, 30),
    organization: s(body.organization),
    role: s(body.role, 60),
    projectName: s(body.projectName, 120),
    // Amount is set on the server from the current price, not taken from the client.
    amount: annualPrice(),
    currency: ACADEMY_PLUS_PRICE.currency,
    billing: "annual",
    paymentMethod: s(body.paymentMethod, 10),
    paymentReference: s(body.paymentReference, 60),
    paidAt: s(body.paidAt, 30),
    status: "payment_pending_verification",
    createdAt: new Date().toISOString(),
  };

  const errors: Record<string, string> = {};
  if (record.name.length < 2) errors.name = "Enter your full name.";
  if (!EMAIL.test(record.email)) errors.email = "Enter a valid email.";
  if (!PHONE.test(record.phone)) errors.phone = "Enter a valid phone number.";
  if (record.paymentMethod !== "upi" && record.paymentMethod !== "bank")
    errors.paymentMethod = "Choose how you paid.";
  if (record.paymentReference.length < 6)
    errors.paymentReference = "Enter the UTR / transaction reference.";
  if (Object.keys(errors).length)
    return NextResponse.json({ error: "Please fix the highlighted fields.", errors }, { status: 422 });

  const saved = await forwardOrStore("/api/academy-plus/memberships", "academy-plus-memberships", record);
  if (!saved.ok) return NextResponse.json({ error: saved.error }, { status: saved.status });
  return NextResponse.json({ membership: saved.record, storage: saved.storage });
}
