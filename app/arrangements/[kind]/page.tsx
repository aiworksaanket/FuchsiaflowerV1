import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ListingView } from "@/components/listing-view";
import { ARRANGEMENTS } from "@/lib/catalog";
import type { Arrangement } from "@/lib/types";

export function generateStaticParams() {
  return ARRANGEMENTS.map((item) => ({ kind: item.id }));
}

export default async function ArrangementPage({ params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  const match = ARRANGEMENTS.find((item) => item.id === kind);
  if (!match) notFound();
  return (
    <Suspense fallback={<p className="p-8">Loading flowers…</p>}>
      <ListingView title={match.label} description={match.text} base={{ arrangement: match.id as Arrangement }} crumbs={[{ href: "/", label: "Home" }, { href: "/arrangements", label: "Arrangements" }, { href: `/arrangements/${match.id}`, label: match.label }]} />
    </Suspense>
  );
}
