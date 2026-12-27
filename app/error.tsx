"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60svh] max-w-[900px] flex-col items-center justify-center px-5 py-24 text-center">
      <p className="eyebrow text-sky-deep">Something went wrong</p>
      <h1 className="font-display mt-4 text-[clamp(2.4rem,5vw,4.6rem)] leading-none">A quiet interruption.</h1>
      <p className="mt-5 max-w-md text-sm leading-relaxed text-ink/60">
        The page could not be loaded just now. Please try again.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 inline-flex items-center gap-2 bg-ink px-7 py-4 text-[11px] uppercase tracking-[0.18em] text-ivory hover:bg-ink-soft"
      >
        Try again
      </button>
    </div>
  );
}
