import { isValidProofUrl, URL_PROOF_ERROR } from "@/lib/format";

export interface ChainVerifyResult {
  tx: string;
  at: number;
}

export interface ProofSubmitResult {
  ok: true;
  proof: string;
  at: number;
}

export interface ProofSubmitError {
  ok: false;
  error: string;
}

export interface VerificationService {
  generateTxHash(): string;
  verifyOnChain(
    taskId: string,
    signal?: AbortSignal,
  ): Promise<ChainVerifyResult>;
  validateAndPrepareProof(
    url: string,
  ): ProofSubmitResult | ProofSubmitError;
}

export function generateRandomTxHash(): string {
  let s = "0x";
  const hex = "0123456789abcdef";
  for (let i = 0; i < 64; i++) {
    s += hex[Math.floor(Math.random() * 16)] ?? "0";
  }
  return s;
}

export class SimulatedVerificationService implements VerificationService {
  private readonly chainDelayMs: number;

  constructor(chainDelayMs = 1700) {
    this.chainDelayMs = chainDelayMs;
  }

  generateTxHash(): string {
    return generateRandomTxHash();
  }

  verifyOnChain(
    _taskId: string,
    signal?: AbortSignal,
  ): Promise<ChainVerifyResult> {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) {
        reject(new DOMException("Aborted", "AbortError"));
        return;
      }

      const timer = setTimeout(() => {
        signal?.removeEventListener("abort", onAbort);
        resolve({
          tx: this.generateTxHash(),
          at: Date.now(),
        });
      }, this.chainDelayMs);

      function onAbort() {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      }

      signal?.addEventListener("abort", onAbort, { once: true });
    });
  }

  validateAndPrepareProof(
    url: string,
  ): ProofSubmitResult | ProofSubmitError {
    const trimmed = url.trim();
    if (!isValidProofUrl(trimmed)) {
      return { ok: false, error: URL_PROOF_ERROR };
    }
    return {
      ok: true,
      proof: trimmed,
      at: Date.now(),
    };
  }
}

export const defaultVerificationService: VerificationService =
  new SimulatedVerificationService();

