import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-24">
      <h1 className="text-[22px] font-bold text-black">That page is not in the shop</h1>
      <p className="mt-4">The link may be old, or the flower was never listed.</p>
      <Link href="/flowers" className="mt-6 inline-flex h-12 items-center bg-forest px-6 text-paper">Browse flowers</Link>
    </main>
  );
}
