import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

const UPSTREAM_BASE = (
  process.env.MST_API_UPSTREAM ||
  process.env.NEXT_PUBLIC_API_BASE ||
  "https://thrive-labored-emerald.ngrok-free.dev"
).replace(/\/+$/, "");

const LOCAL_FILE = path.join(process.cwd(), ".data", "event-registrations.jsonl");

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[0-9\s()-]{7,20}$/;
const s = (v: unknown, max = 200) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

/**
 * Saves an event registration. Forwards to the MST backend
 * (POST {upstream}/api/event-registrations); while the backend has no such
 * endpoint, falls back to a local JSONL file in .data/ so nothing is lost.
 */
export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const fee = typeof body.fee === "number" && body.fee > 0 ? body.fee : null;
  const reg = {
    id: randomUUID(),
    eventSlug: s(body.eventSlug, 120),
    eventTitle: s(body.eventTitle),
    name: s(body.name, 120),
    email: s(body.email, 160).toLowerCase(),
    phone: s(body.phone, 30),
    organization: s(body.organization),
    role: s(body.role, 60),
    fee,
    currency: s(body.currency, 8) || "INR",
    paymentMethod: fee ? s(body.paymentMethod, 10) || null : null,
    paymentReference: fee ? s(body.paymentReference, 60) : "",
    paidAt: fee ? s(body.paidAt, 30) : "",
    // Manual payments are confirmed by the MST team after checking the reference.
    status: fee ? "payment_pending_verification" : "confirmed",
    createdAt: new Date().toISOString(),
  };

  const errors: Record<string, string> = {};
  if (!reg.eventSlug) errors.eventSlug = "Event is missing.";
  if (reg.name.length < 2) errors.name = "Enter your full name.";
  if (!EMAIL.test(reg.email)) errors.email = "Enter a valid email.";
  if (!PHONE.test(reg.phone)) errors.phone = "Enter a valid phone number.";
  if (fee) {
    if (reg.paymentMethod !== "upi" && reg.paymentMethod !== "bank")
      errors.paymentMethod = "Choose how you paid.";
    if (reg.paymentReference.length < 6)
      errors.paymentReference = "Enter the UTR / transaction reference.";
  }
  if (Object.keys(errors).length)
    return NextResponse.json({ error: "Please fix the highlighted fields.", errors }, { status: 422 });

  try {
    const res = await fetch(`${UPSTREAM_BASE}/api/event-registrations`, {
      method: "POST",
      headers: { "content-type": "application/json", "ngrok-skip-browser-warning": "true" },
      body: JSON.stringify(reg),
      cache: "no-store",
    });
    const type = res.headers.get("content-type") || "";
    if (res.ok && type.includes("application/json")) {
      const data = (await res.json()) as Record<string, unknown>;
      return NextResponse.json({ registration: { ...reg, ...(data.registration as object) }, storage: "backend" });
    }
    if (res.status !== 404 && type.includes("application/json")) {
      const data = (await res.json()) as { error?: string };
      return NextResponse.json({ error: data.error || `Registration failed (${res.status}).` }, { status: res.status });
    }
  } catch {
    // Backend unreachable: fall through to local storage.
  }

  try {
    await mkdir(path.dirname(LOCAL_FILE), { recursive: true });
    await appendFile(LOCAL_FILE, JSON.stringify(reg) + "\n", "utf8");
    return NextResponse.json({ registration: reg, storage: "local" });
  } catch {
    return NextResponse.json({ error: "Could not save your registration. Please try again." }, { status: 500 });
  }
}
