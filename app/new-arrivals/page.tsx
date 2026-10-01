import { Suspense } from "react";
import { ListingView } from "@/components/listing-view";

export const metadata = { title: "New arrivals" };

export default function NewArrivalsPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading flowers…</p>}>
      <ListingView title="New arrivals" description="Recently added to the prototype catalog." base={{ isNew: true }} crumbs={[{ href: "/", label: "Home" }, { href: "/new-arrivals", label: "New arrivals" }]} />
    </Suspense>
  );
}
