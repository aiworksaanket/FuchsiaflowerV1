import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ListingView } from "@/components/listing-view";
import { OCCASIONS } from "@/lib/catalog";
import type { OccasionSlug } from "@/lib/types";

export function generateStaticParams() {
  return OCCASIONS.map((occasion) => ({ slug: occasion.slug }));
}

export default async function OccasionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const match = OCCASIONS.find((item) => item.slug === slug);
  if (!match) notFound();
  return (
    <Suspense fallback={<p className="p-8">Loading flowers…</p>}>
      <ListingView
        title={match.label}
        description={match.text}
        base={{ occasion: match.slug as OccasionSlug }}
        crumbs={[{ href: "/", label: "Home" }, { href: `/occasions/${match.slug}`, label: match.label }]}
      />
    </Suspense>
  );
}
