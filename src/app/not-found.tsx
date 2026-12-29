import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-24">
      <h1 className="font-display text-4xl">This page is not on the press.</h1>
      <p className="mt-3 text-plate">The address may be unpublished or mistyped.</p>
      <Link href="/" className="mt-6 inline-block text-stamp">
        Back to Folio
      </Link>
    </main>
  );
}
