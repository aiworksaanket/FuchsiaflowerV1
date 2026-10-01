export default function Loading() {
  return (
    <main className="mx-auto max-w-[1440px] px-4 py-10 lg:px-8" aria-busy="true" aria-label="Loading">
      <div className="h-12 w-64 bg-beige" />
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => <div key={index} className="aspect-[4/5] bg-beige" />)}
      </div>
    </main>
  );
}
