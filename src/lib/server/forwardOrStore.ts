import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

const UPSTREAM_BASE = (
  process.env.MST_API_UPSTREAM ||
  process.env.NEXT_PUBLIC_API_BASE ||
  "https://thrive-labored-emerald.ngrok-free.dev"
).replace(/\/+$/, "");

export type SaveResult =
  | { ok: true; record: Record<string, unknown>; storage: "backend" | "local" }
  | { ok: false; status: number; error: string };

/**
 * POSTs a record to the MST backend at `apiPath`. If the backend doesn't have
 * that endpoint yet (404) or is unreachable, appends it to .data/<file>.jsonl
 * so nothing is lost. Not durable on serverless hosts.
 */
export async function forwardOrStore(
  apiPath: string,
  file: string,
  record: Record<string, unknown>,
): Promise<SaveResult> {
  try {
    const res = await fetch(`${UPSTREAM_BASE}${apiPath}`, {
      method: "POST",
      headers: { "content-type": "application/json", "ngrok-skip-browser-warning": "true" },
      body: JSON.stringify(record),
      cache: "no-store",
    });
    const isJson = (res.headers.get("content-type") || "").includes("application/json");
    if (res.ok && isJson) {
      const data = (await res.json()) as { record?: object };
      return { ok: true, record: { ...record, ...(data.record ?? {}) }, storage: "backend" };
    }
    if (res.status !== 404 && isJson) {
      const data = (await res.json()) as { error?: string };
      return { ok: false, status: res.status, error: data.error || `Request failed (${res.status}).` };
    }
  } catch {
    // Backend unreachable: fall through to local storage.
  }
  try {
    const target = path.join(process.cwd(), ".data", `${file}.jsonl`);
    await mkdir(path.dirname(target), { recursive: true });
    await appendFile(target, JSON.stringify(record) + "\n", "utf8");
    return { ok: true, record, storage: "local" };
  } catch {
    return { ok: false, status: 500, error: "Could not save. Please try again." };
  }
}
