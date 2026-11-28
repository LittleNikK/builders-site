export const URL_PROOF_REGEX = /^https?:\/\/[^\s/]+\.[^\s]+/;
export const URL_PROOF_ERROR = "Enter a full URL starting with https://";

export function isValidProofUrl(value: string): boolean {
  return URL_PROOF_REGEX.test(value.trim());
}

export function fmt(t: number): string {
  const d = new Date(t);
  return (
    d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) +
    " · " +
    String(d.getHours()).padStart(2, "0") +
    ":" +
    String(d.getMinutes()).padStart(2, "0")
  );
}

export function fmtDay(t: number): string {
  return new Date(t).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function shortTx(tx: string | null | undefined): string {
  if (!tx) return "";
  return tx.slice(0, 8) + "…" + tx.slice(-4);
}

