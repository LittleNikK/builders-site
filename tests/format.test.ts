import { describe, expect, it } from "vitest";
import { fmt, fmtDay, isValidProofUrl, shortTx } from "@/lib/format";

describe("format utilities", () => {
  it("validates proof URLs matching legacy regex", () => {
    expect(isValidProofUrl("http://a.b")).toBe(true);
    expect(isValidProofUrl("https://tidewater.xyz/g2")).toBe(true);
    expect(isValidProofUrl("  https://example.com/path?a=1  ")).toBe(true);
    expect(isValidProofUrl("https://x")).toBe(false);
    expect(isValidProofUrl("ftp://x.y")).toBe(false);
    expect(isValidProofUrl("https://has space.com")).toBe(false);
    expect(isValidProofUrl("")).toBe(false);
  });

  it("formats tx hash as first 8 + … + last 4", () => {
    const tx =
      "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef";
    expect(shortTx(tx)).toBe("0x123456…cdef");
    expect(shortTx(null)).toBe("");
  });

  it("formats dates and times cleanly", () => {
    const ts = new Date(2026, 0, 15, 9, 5).getTime();
    expect(fmtDay(ts)).toBe("Jan 15");
    expect(fmt(ts)).toBe("Jan 15 · 09:05");
  });
});

