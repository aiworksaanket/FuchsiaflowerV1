export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex flex-col items-center leading-none text-black">
      <span className="font-serif text-[1.65rem] tracking-[0.04em] sm:text-[2rem]">
        Fuchsia<span className="text-gold">Flower</span>
      </span>
      <span className="mt-1 h-px w-14 bg-gold" aria-hidden />
      {compact ? null : (
        <span className="mt-1 text-[10px] font-sans uppercase tracking-[0.22em] text-black">Fresh flowers</span>
      )}
    </span>
  );
}
