"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <main className="mx-auto max-w-xl px-4 py-24">
      <h1 className="font-display text-4xl">The press jammed.</h1>
      <p className="mt-3 text-plate">Reload this view, or go back and try the last action again.</p>
      <button className="mt-6 text-stamp" onClick={reset} type="button">
        Try again
      </button>
    </main>
  );
}
