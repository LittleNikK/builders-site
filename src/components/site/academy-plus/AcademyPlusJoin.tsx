"use client";

import { useState } from "react";
import { LogoIcon } from "@/components/ui/Icons";
import {
  ACADEMY_PLUS_PRICE,
  PERKS,
  annualPrice,
} from "@/features/academy-plus/academyPlus.data";
import { MANUAL_PAYMENT, formatMoney, upiLink } from "@/features/events/payment";
import { cn } from "@/lib/cn";
import { Check } from "./icons";
import "./academy-plus.css";

const ROLES = ["Founder", "Student", "Developer", "Designer", "Other"];
type Key =
  | "name" | "email" | "phone" | "organization" | "role" | "projectName"
  | "paymentMethod" | "paymentReference" | "paidAt" | "_form";
type Errors = Partial<Record<Key, string>>;

function Field({ label, error, children }: { label: string; error: string | undefined; children: React.ReactNode }) {
  return (
    <label className={cn("ap-field", error && "has-error")}>
      <span>{label}</span>
      {children}
      {error && <small role="alert">{error}</small>}
    </label>
  );
}

export function AcademyPlusJoin({ onBack }: { onBack: () => void }) {
  const total = annualPrice();
  const cur = ACADEMY_PLUS_PRICE.currency;
  const hasUpi = Boolean(MANUAL_PAYMENT.upiId);
  const hasBank = Boolean(MANUAL_PAYMENT.accountNumber);
  const [form, setForm] = useState({
    name: "", email: "", phone: "", organization: "", role: "Founder", projectName: "",
    paymentMethod: (hasUpi || !hasBank ? "upi" : "bank") as "upi" | "bank",
    paymentReference: "", paidAt: new Date().toISOString().slice(0, 10), confirm: false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [copied, setCopied] = useState("");

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));
  const copy = async (k: string, v: string) => {
    try {
      await navigator.clipboard.writeText(v);
      setCopied(k);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      // Clipboard blocked: the value stays visible to copy by hand.
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Errors = {};
    if (form.name.trim().length < 2) errs.name = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = "Enter a valid email.";
    if (!/^\+?[0-9\s()-]{7,20}$/.test(form.phone.trim())) errs.phone = "Enter a valid phone number.";
    if (form.paymentReference.trim().length < 6) errs.paymentReference = "Enter the UTR / transaction reference from your payment.";
    if (!form.confirm) errs._form = "Please confirm you have completed the payment.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setBusy(true);
    try {
      const { confirm: _c, ...payload } = form;
      void _c;
      const res = await fetch("/api/academy-plus/memberships", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { membership?: { id: string }; error?: string; errors?: Errors };
      if (!res.ok || !data.membership) {
        setErrors({ ...(data.errors ?? {}), _form: data.error || `Signup failed (${res.status}).` });
        return;
      }
      setDone(data.membership.id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErrors({ _form: "Network error. Please check your connection and try again." });
    } finally {
      setBusy(false);
    }
  };

  const summary = (
    <aside className="ap-summary">
      <div className="ap-summary-head">
        <LogoIcon width={36} height={32} />
        <div>
          <strong>Academy+ Membership</strong>
          <span>Annual · access until {ACADEMY_PLUS_PRICE.accessUntil}</span>
        </div>
      </div>
      <ul>
        {PERKS.slice(0, 6).map((p) => (
          <li key={p}><Check /> {p}</li>
        ))}
      </ul>
      <dl>
        <div><dt>{formatMoney(ACADEMY_PLUS_PRICE.monthly, cur)} × 12 months</dt><dd>{formatMoney(total, cur)}</dd></div>
        <div className="is-total"><dt>Total due</dt><dd>{formatMoney(total, cur)}</dd></div>
      </dl>
      {ACADEMY_PLUS_PRICE.isDemo && <p className="ap-demo-note">Demo price. Final pricing coming soon.</p>}
    </aside>
  );

  if (done) {
    return (
      <div className="ap-page ap-join">
        <div className="ap-join-inner">
          <button type="button" className="ap-back" onClick={onBack}>← Back to Academy+</button>
          <div className="ap-join-grid">
            <div className="ap-done">
              <span className="ap-done-icon" aria-hidden="true">✓</span>
              <h1>Welcome aboard!</h1>
              <p>
                We&apos;ve received your signup and payment details. Once the MST team verifies your
                payment, your Academy+ membership will be emailed to <strong>{form.email}</strong>.
              </p>
              <p className="ap-ref">Reference <code>{done.slice(0, 8).toUpperCase()}</code></p>
            </div>
            {summary}
          </div>
        </div>
      </div>
    );
  }

  const link = cur === "INR" ? upiLink(total, "Academy+ membership") : null;

  return (
    <div className="ap-page ap-join">
      <div className="ap-join-inner">
        <button type="button" className="ap-back" onClick={onBack}>← Back to Academy+</button>
        <h1 className="ap-join-title">Join Academy+</h1>
        <p className="ap-join-sub">Fill in your details, pay, and add your payment reference. Your membership is emailed once we verify it.</p>

        <div className="ap-join-grid">
          <form className="ap-form" onSubmit={submit} noValidate>
            <fieldset>
              <legend><span className="ap-step">1</span> Your details</legend>
              <Field label="Full name" error={errors.name}>
                <input value={form.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" />
              </Field>
              <div className="ap-field-row">
                <Field label="Email (membership is sent here)" error={errors.email}>
                  <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" />
                </Field>
                <Field label="Phone" error={errors.phone}>
                  <input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" placeholder="+91" />
                </Field>
              </div>
              <div className="ap-field-row">
                <Field label="College / organisation" error={errors.organization}>
                  <input value={form.organization} onChange={(e) => set("organization", e.target.value)} autoComplete="organization" />
                </Field>
                <Field label="I am a" error={errors.role}>
                  <select value={form.role} onChange={(e) => set("role", e.target.value)}>
                    {ROLES.map((r) => <option key={r}>{r}</option>)}
                  </select>
                </Field>
              </div>
              <Field label="Project name (optional)" error={errors.projectName}>
                <input value={form.projectName} onChange={(e) => set("projectName", e.target.value)} />
              </Field>
            </fieldset>

            <fieldset>
              <legend><span className="ap-step">2</span> Pay {formatMoney(total, cur)}</legend>
              <p className="ap-note">Online payment isn&apos;t available yet. Pay manually using one of the options below, then enter the transaction reference (UTR).</p>

              {hasUpi && hasBank && (
                <div className="ap-paytabs" role="tablist">
                  {(["upi", "bank"] as const).map((m) => (
                    <button key={m} type="button" role="tab" aria-selected={form.paymentMethod === m}
                      className={cn(form.paymentMethod === m && "is-active")} onClick={() => set("paymentMethod", m)}>
                      {m === "upi" ? "UPI" : "Bank transfer"}
                    </button>
                  ))}
                </div>
              )}
              {!hasUpi && !hasBank && (
                <p className="ap-alert">Payment details haven&apos;t been published yet. Please contact the MST team before signing up.</p>
              )}
              {hasUpi && form.paymentMethod === "upi" && (
                <div className="ap-paybox">
                  <div className="ap-payline">
                    <span>UPI ID</span><strong>{MANUAL_PAYMENT.upiId}</strong>
                    <button type="button" onClick={() => void copy("upi", MANUAL_PAYMENT.upiId)}>{copied === "upi" ? "Copied" : "Copy"}</button>
                  </div>
                  <div className="ap-payline"><span>Payee</span><strong>{MANUAL_PAYMENT.payeeName}</strong></div>
                  <div className="ap-payline"><span>Amount</span><strong>{formatMoney(total, cur)}</strong></div>
                  {link && <a className="ap-btn-sm" href={link}>Open UPI app to pay</a>}
                </div>
              )}
              {hasBank && form.paymentMethod === "bank" && (
                <div className="ap-paybox">
                  {[
                    ["Account name", MANUAL_PAYMENT.accountName],
                    ["Account number", MANUAL_PAYMENT.accountNumber],
                    ["IFSC", MANUAL_PAYMENT.ifsc],
                    ["Bank", MANUAL_PAYMENT.bankName],
                  ].filter(([, v]) => v).map(([k, v]) => (
                    <div key={k} className="ap-payline">
                      <span>{k}</span><strong>{v}</strong>
                      <button type="button" onClick={() => void copy(k as string, v as string)}>{copied === k ? "Copied" : "Copy"}</button>
                    </div>
                  ))}
                  <div className="ap-payline"><span>Amount</span><strong>{formatMoney(total, cur)}</strong></div>
                </div>
              )}
              {MANUAL_PAYMENT.note && <p className="ap-note">{MANUAL_PAYMENT.note}</p>}

              <div className="ap-field-row">
                <Field label="UTR / transaction reference" error={errors.paymentReference}>
                  <input value={form.paymentReference} onChange={(e) => set("paymentReference", e.target.value)} placeholder="e.g. 412345678901" />
                </Field>
                <Field label="Payment date" error={errors.paidAt}>
                  <input type="date" value={form.paidAt} onChange={(e) => set("paidAt", e.target.value)} />
                </Field>
              </div>
              <label className="ap-confirm">
                <input type="checkbox" checked={form.confirm} onChange={(e) => set("confirm", e.target.checked)} />
                I have paid {formatMoney(total, cur)} and the reference above is correct.
              </label>
            </fieldset>

            {errors._form && <p className="ap-alert" role="alert">{errors._form}</p>}
            <button type="submit" className="ap-btn-lg ap-submit" disabled={busy}>
              {busy ? "Submitting…" : "Complete signup"}
            </button>
          </form>
          {summary}
        </div>
      </div>
    </div>
  );
}
