"use client";

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center gap-4 bg-[#03060a] p-6 text-center text-white">
      <h1 className="headline-sm">Something went wrong</h1>
      <p className="body-sm max-w-md text-white/75">
        An unexpected error occurred while rendering Seven Oceans.
      </p>
      <button
        type="button"
        onClick={reset}
        className="btn-hero-rect"
      >
        Reload stage
      </button>
    </div>
  );
}

