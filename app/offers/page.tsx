import { COUPONS } from "@/lib/catalog";

export const metadata = { title: "Offers" };

export default function OffersPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-[22px] font-bold text-black">Development offers</h1>
      <p className="mt-4 leading-relaxed">Coupons apply to eligible flowers only, including sale prices. The minimum is the eligible subtotal before the discount, and it excludes delivery. One coupon per order. A failed simulated payment does not use the coupon.</p>
      <ul className="mt-8 space-y-4">
        {COUPONS.map((coupon) => (
          <li key={coupon.code} className="border border-line p-4">
            <p className="text-lg font-bold">{coupon.code}</p>
            <p className="mt-1 text-sm">{coupon.label}. Valid {coupon.startsOn} to {coupon.endsOn}.</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
