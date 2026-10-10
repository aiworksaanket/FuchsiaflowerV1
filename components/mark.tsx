export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex flex-col items-center leading-none text-black">
      <span className="type-wordmark sm:text-2xl">
        Fuchsia<span className="text-gold">Flower</span>
      </span>
      <span className="mt-1 h-px w-14 bg-gold" aria-hidden />
      {compact ? null : (
        <span className="type-caption mt-1 uppercase tracking-[0.22em] text-black">Fresh flowers</span>
      )}
    </span>
  );
}
