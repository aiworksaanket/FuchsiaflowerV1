export const metadata = { title: "Flower care" };

export default function CarePage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-[22px] font-bold text-black">Flower care</h1>
      <div className="mt-6 space-y-4 leading-relaxed">
        <p>Recut stems at an angle before they go into water. Change the water daily and strip any leaves that would sit under it.</p>
        <p>Keep cut flowers out of direct afternoon sun and away from fruit. Tulips keep drinking and growing, so a tall vase helps.</p>
        <p>Lilies drop pollen that stains. Orchids want bright indirect light and bark that dries between waterings, not a vase filled over the crown.</p>
      </div>
    </main>
  );
}
