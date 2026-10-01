import Link from "next/link";
import { ARRANGEMENTS } from "@/lib/catalog";

export const metadata = { title: "Arrangements" };

export default function ArrangementsPage() {
  return (
    <main className="mx-auto max-w-[1440px] px-4 py-10 lg:px-8">
      <h1 className="text-[22px] font-bold text-black">Arrangements</h1>
      <p className="mt-3 max-w-xl text-lg">Hand-tied, in a vase, in a basket, or kept as a longer gift.</p>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {ARRANGEMENTS.map((item) => (
          <Link key={item.id} href={`/arrangements/${item.id}`} className="grid grid-cols-[9rem_1fr] gap-4">
            <img src={item.image} alt="" className="aspect-square object-cover" />
            <span><span className="text-lg font-bold">{item.label}</span><span className="mt-2 block text-sage">{item.text}</span></span>
          </Link>
        ))}
      </div>
    </main>
  );
}
