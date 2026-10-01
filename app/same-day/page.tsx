import { Suspense } from "react";
import { ListingView } from "@/components/listing-view";

export const metadata = { title: "Same-day" };

export default function SameDayPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading flowers…</p>}>
      <ListingView title="Same-day flowers" description="These bunches can be offered today in the mock pincode list, before the 2:00 PM development cutoff. A successful payment still waits for store confirmation." base={{ sameDay: true }} crumbs={[{ href: "/", label: "Home" }, { href: "/same-day", label: "Same-day" }]} />
    </Suspense>
  );
}
