"use client";

import { useState } from "react";
import type { CollegeEvent } from "@/features/events/events";
import {
  MANUAL_PAYMENT,
  formatMoney,
  upiLink,
  type EventRegistrationInput,
} from "@/features/events/payment";
import { cn } from "@/lib/cn";
import { EventPhoto } from "./EventPhoto";
import "./events.css";

const ROLES = ["Student", "Founder", "Developer", "Faculty", "Other"];
type Errors = Partial<Record<keyof EventRegistrationInput | "_form", string>>;

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error: string | undefined;
  children: React.ReactNode;
}) {
  return (
    <label className={cn("evx-field", error && "has-error")}>
      <span>{label}</span>
      {children}
      {error && <small role="alert">{error}</small>}
    </label>
  );
}

export function EventRegister({
  event,
  onBack,
}: {
  event: CollegeEvent;
  onBack: () => void;
}) {
  const paid = event.fee !== null;
  const hasUpi = Boolean(MANUAL_PAYMENT.upiId);
  const hasBank = Boolean(MANUAL_PAYMENT.accountNumber);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    organization: "",
    role: "Student",
    paymentMethod: (hasUpi ? "upi" : hasBank ? "bank" : "upi") as "upi" | "bank",
    paymentReference: "",
    paidAt: new Date().toISOString().slice(0, 10),
    confirm: false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<null | { id: string; status: string }>(null);
  const [copied, setCopied] = useState("");

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const copy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      // Clipboard blocked: the value is still visible to copy by hand.
    }
  };

  if (event.phase !== "upcoming") {
    return (
      <section className="evx-page evx-register">
        <button type="button" onClick={onBack} className="evx-back">← Back to event</button>
        <div className="evx-notice">
          <h2>Registrations are closed</h2>
          <p>{event.title} has already taken place.</p>
        </div>
      </section>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Errors = {};
    if (form.name.trim().length < 2) errs.name = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = "Enter a valid email.";
    if (!/^\+?[0-9\s()-]{7,20}$/.test(form.phone.trim())) errs.phone = "Enter a valid phone number.";
    if (paid && form.paymentReference.trim().length < 6)
      errs.paymentReference = "Enter the UTR / transaction reference from your payment.";
    if (paid && !form.confirm) errs._form = "Please confirm you have completed the payment.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const body: EventRegistrationInput = {
      eventSlug: event.slug,
      eventTitle: event.title,
      name: form.name,
      email: form.email,
      phone: form.phone,
      organization: form.organization,
      role: form.role,
      fee: event.fee,
      currency: event.currency,
      paymentMethod: paid ? form.paymentMethod : null,
      paymentReference: paid ? form.paymentReference : "",
      paidAt: paid ? form.paidAt : "",
    };
    setBusy(true);
    try {
      const res = await fetch("/api/event-registrations", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => ({}))) as {
        registration?: { id: string; status: string };
        error?: string;
        errors?: Errors;
      };
      if (!res.ok || !data.registration) {
        setErrors({ ...(data.errors ?? {}), _form: data.error || `Registration failed (${res.status}).` });
        return;
      }
      setDone(data.registration);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErrors({ _form: "Network error. Please check your connection and try again." });
    } finally {
      setBusy(false);
    }
  };

  const summary = (
    <aside className="evx-reg-summary">
      <div className="evx-reg-cover">
        <EventPhoto src={event.cover} alt="" sizes="360px" />
      </div>
      <div className="evx-reg-summary-body">
        <h2>{event.title}</h2>
        <dl>
          {event.dateLabel && (<div><dt>Date</dt><dd>{event.dateLabel}</dd></div>)}
          {event.venue && (<div><dt>Location</dt><dd>{event.venue}</dd></div>)}
          {event.tag && (<div><dt>Type</dt><dd>{event.tag}</dd></div>)}
          <div className="is-total">
            <dt>Entry fee</dt>
            <dd>{paid ? formatMoney(event.fee as number, event.currency) : "Free"}</dd>
          </div>
        </dl>
      </div>
    </aside>
  );

  if (done) {
    const pending = done.status !== "confirmed";
    return (
      <section className="evx-page evx-register">
        <button type="button" onClick={onBack} className="evx-back">← Back to event</button>
        <div className="evx-reg-grid">
          <div className="evx-reg-done">
            <span className={cn("evx-reg-done-icon", pending && "is-pending")} aria-hidden="true">
              {pending ? "⏳" : "✓"}
            </span>
            <h1>{pending ? "Registration received" : "You're registered!"}</h1>
            <p>
              {pending
                ? "We've received your registration and payment details. The MST team will verify your payment and email your confirmation to "
                : "Your spot is confirmed. Event details will be sent to "}
              <strong>{form.email}</strong>.
            </p>
            <p className="evx-reg-ref">
              Registration ID <code>{done.id.slice(0, 8).toUpperCase()}</code>
            </p>
          </div>
          {summary}
        </div>
      </section>
    );
  }

  const link = paid ? upiLink(event.fee as number, event.title) : null;

  return (
    <section className="evx-page evx-register">
      <button type="button" onClick={onBack} className="evx-back">← Back to event</button>
      <h1 className="evx-reg-title">Register for {event.title}</h1>
      <p className="evx-reg-sub">
        {paid
          ? "Fill in your details, pay the entry fee, and add the payment reference."
          : "Takes under a minute. Entry is free."}
      </p>

      <div className="evx-reg-grid">
        <form className="evx-reg-form" onSubmit={submit} noValidate>
          <fieldset>
            <legend><span className="evx-step">1</span> Your details</legend>
            <Field label="Full name" error={errors.name}>
              <input value={form.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" required />
            </Field>
            <div className="evx-field-row">
              <Field label="Email" error={errors.email}>
                <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" required />
              </Field>
              <Field label="Phone" error={errors.phone}>
                <input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" placeholder="+91" required />
              </Field>
            </div>
            <div className="evx-field-row">
              <Field label="College / organisation" error={errors.organization}>
                <input value={form.organization} onChange={(e) => set("organization", e.target.value)} autoComplete="organization" />
              </Field>
              <Field label="I am a" error={errors.role}>
                <select value={form.role} onChange={(e) => set("role", e.target.value)}>
                  {ROLES.map((r) => <option key={r}>{r}</option>)}
                </select>
              </Field>
            </div>
          </fieldset>

          {paid && (
            <fieldset>
              <legend><span className="evx-step">2</span> Pay {formatMoney(event.fee as number, event.currency)}</legend>
              <p className="evx-pay-note">
                Online payment isn&apos;t available yet. Pay manually using one of the options below, then enter the
                transaction reference (UTR) so we can verify it.
              </p>

              {(hasUpi && hasBank) && (
                <div className="evx-pay-tabs" role="tablist">
                  {(["upi", "bank"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      role="tab"
                      aria-selected={form.paymentMethod === m}
                      className={cn(form.paymentMethod === m && "is-active")}
                      onClick={() => set("paymentMethod", m)}
                    >
                      {m === "upi" ? "UPI" : "Bank transfer"}
                    </button>
                  ))}
                </div>
              )}

              {!hasUpi && !hasBank && (
                <p className="evx-alert">Payment details haven&apos;t been published yet. Please contact the MST team before registering.</p>
              )}

              {hasUpi && form.paymentMethod === "upi" && (
                <div className="evx-pay-box">
                  <div className="evx-pay-line">
                    <span>UPI ID</span>
                    <strong>{MANUAL_PAYMENT.upiId}</strong>
                    <button type="button" onClick={() => void copy("upi", MANUAL_PAYMENT.upiId)}>
                      {copied === "upi" ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <div className="evx-pay-line"><span>Payee</span><strong>{MANUAL_PAYMENT.payeeName}</strong></div>
                  <div className="evx-pay-line"><span>Amount</span><strong>{formatMoney(event.fee as number, event.currency)}</strong></div>
                  {link && (
                    <a className="evx-btn-dark" href={link}>Open UPI app to pay</a>
                  )}
                </div>
              )}

              {hasBank && form.paymentMethod === "bank" && (
                <div className="evx-pay-box">
                  {[
                    ["Account name", MANUAL_PAYMENT.accountName],
                    ["Account number", MANUAL_PAYMENT.accountNumber],
                    ["IFSC", MANUAL_PAYMENT.ifsc],
                    ["Bank", MANUAL_PAYMENT.bankName],
                  ]
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <div key={k} className="evx-pay-line">
                        <span>{k}</span>
                        <strong>{v}</strong>
                        <button type="button" onClick={() => void copy(k as string, v as string)}>
                          {copied === k ? "Copied" : "Copy"}
                        </button>
                      </div>
                    ))}
                  <div className="evx-pay-line"><span>Amount</span><strong>{formatMoney(event.fee as number, event.currency)}</strong></div>
                </div>
              )}
              {MANUAL_PAYMENT.note && <p className="evx-pay-note">{MANUAL_PAYMENT.note}</p>}

              <div className="evx-field-row">
                <Field label="UTR / transaction reference" error={errors.paymentReference}>
                  <input
                    value={form.paymentReference}
                    onChange={(e) => set("paymentReference", e.target.value)}
                    placeholder="e.g. 412345678901"
                    required
                  />
                </Field>
                <Field label="Payment date" error={errors.paidAt}>
                  <input type="date" value={form.paidAt} onChange={(e) => set("paidAt", e.target.value)} />
                </Field>
              </div>
              <label className="evx-confirm">
                <input type="checkbox" checked={form.confirm} onChange={(e) => set("confirm", e.target.checked)} />
                I have paid {formatMoney(event.fee as number, event.currency)} and the reference above is correct.
              </label>
            </fieldset>
          )}

          {errors._form && <p className="evx-alert" role="alert">{errors._form}</p>}

          <button type="submit" className="evx-btn-yellow evx-submit" disabled={busy}>
            {busy ? "Submitting…" : paid ? "Submit registration" : "Register for free"}
          </button>
          {paid && (
            <p className="evx-pay-note">
              Your seat is confirmed by email once the MST team verifies the payment.
            </p>
          )}
        </form>
        {summary}
      </div>
    </section>
  );
}
