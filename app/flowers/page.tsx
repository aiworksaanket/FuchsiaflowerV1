import { Suspense } from "react";
import { ListingView } from "@/components/listing-view";

export const metadata = { title: "All flowers" };

export default function FlowersPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading flowers…</p>}>
      <ListingView title="All flowers" description="Every bunch in the prototype catalog, with filters that actually change the grid." crumbs={[{ href: "/", label: "Home" }, { href: "/flowers", label: "Flowers" }]} />
    </Suspense>
  );
}
