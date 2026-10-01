import { Suspense } from "react";
import { ListingView } from "@/components/listing-view";

export const metadata = { title: "Best sellers" };

export default function BestSellersPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading flowers…</p>}>
      <ListingView title="Best sellers" description="The bunches this prototype marks as the ones people return to. The marks are editorial, not a sales ranking from a live shop." base={{ bestSeller: true }} crumbs={[{ href: "/", label: "Home" }, { href: "/best-sellers", label: "Best sellers" }]} />
    </Suspense>
  );
}
