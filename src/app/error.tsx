"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-retro-grid flex items-center justify-center p-6">
      <div className="retro-window max-w-lg w-full p-6 space-y-4">
        <div
          className="text-xl text-[#d86210]"
          style={{ fontFamily: "var(--font-pixel)" }}
        >
          SYSTEM RECOVERED FROM ERROR
        </div>
        <p className="font-mono text-xs text-[#2c2748]">
          {error.message || "Unexpected rendering error occurred."}
        </p>
        <button
          type="button"
          onClick={reset}
          className="retro-btn bg-[#3ec9b8] text-[#12112b] px-4 py-2 text-xs"
        >
          Retry Sync
        </button>
      </div>
    </div>
  );
}
