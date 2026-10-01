import { Suspense } from "react";
import { ListingView } from "@/components/listing-view";

export const metadata = { title: "Bouquets" };

export default function BouquetsPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading flowers…</p>}>
      <ListingView title="Bouquets" description="Hand-tied bunches, wrapped to be given to someone." base={{ arrangement: "hand-tied" }} crumbs={[{ href: "/", label: "Home" }, { href: "/bouquets", label: "Bouquets" }]} />
    </Suspense>
  );
}
