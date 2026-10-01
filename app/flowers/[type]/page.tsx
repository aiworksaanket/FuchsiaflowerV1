import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ListingView } from "@/components/listing-view";
import { FLOWER_TYPES } from "@/lib/catalog";
import type { FlowerType } from "@/lib/types";

export function generateStaticParams() {
  return FLOWER_TYPES.map((type) => ({ type: type.id }));
}

export default async function FlowerTypePage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const match = FLOWER_TYPES.find((item) => item.id === type);
  if (!match) notFound();
  return (
    <Suspense fallback={<p className="p-8">Loading flowers…</p>}>
      <ListingView
        title={match.label}
        description={match.text}
        base={{ flowerType: match.id as FlowerType }}
        crumbs={[{ href: "/", label: "Home" }, { href: "/flowers", label: "Flowers" }, { href: `/flowers/${match.id}`, label: match.label }]}
      />
    </Suspense>
  );
}
