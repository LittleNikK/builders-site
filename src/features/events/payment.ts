/**
 * Manual payment details for paid event registrations (no gateway yet).
 * Set in .env — any value left empty is simply not shown:
 *   NEXT_PUBLIC_PAYMENT_UPI_ID, NEXT_PUBLIC_PAYMENT_PAYEE_NAME,
 *   NEXT_PUBLIC_PAYMENT_BANK_NAME, NEXT_PUBLIC_PAYMENT_ACCOUNT_NAME,
 *   NEXT_PUBLIC_PAYMENT_ACCOUNT_NUMBER, NEXT_PUBLIC_PAYMENT_IFSC,
 *   NEXT_PUBLIC_PAYMENT_NOTE
 */
export const MANUAL_PAYMENT = {
  upiId: process.env.NEXT_PUBLIC_PAYMENT_UPI_ID || "",
  payeeName: process.env.NEXT_PUBLIC_PAYMENT_PAYEE_NAME || "MST Blockchain",
  bankName: process.env.NEXT_PUBLIC_PAYMENT_BANK_NAME || "",
  accountName: process.env.NEXT_PUBLIC_PAYMENT_ACCOUNT_NAME || "",
  accountNumber: process.env.NEXT_PUBLIC_PAYMENT_ACCOUNT_NUMBER || "",
  ifsc: process.env.NEXT_PUBLIC_PAYMENT_IFSC || "",
  note: process.env.NEXT_PUBLIC_PAYMENT_NOTE || "",
};

export const formatMoney = (amount: number, currency: string) => {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
};

/** UPI deep link: opens GPay/PhonePe/Paytm with amount pre-filled on mobile. */
export const upiLink = (amount: number, note: string) =>
  MANUAL_PAYMENT.upiId
    ? `upi://pay?${new URLSearchParams({
        pa: MANUAL_PAYMENT.upiId,
        pn: MANUAL_PAYMENT.payeeName,
        am: amount.toFixed(2),
        cu: "INR",
        tn: note.slice(0, 50),
      })}`
    : null;

export interface EventRegistrationInput {
  eventSlug: string;
  eventTitle: string;
  name: string;
  email: string;
  phone: string;
  organization: string;
  role: string;
  fee: number | null;
  currency: string;
  paymentMethod: "upi" | "bank" | null;
  paymentReference: string;
  paidAt: string;
}
