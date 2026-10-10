"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useShop } from "./shop-provider";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${rating} out of 5`}>
      {Array.from({ length: 5 }, (_, index) => (
        <svg key={index} width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" className={index < Math.round(rating) ? "text-star" : "text-[#e4e4e4]"}>
          <path fill="currentColor" d="M8 1.15 9.95 5.7l4.9.42-3.74 3.2 1.14 4.83L8 11.55 3.75 14.15l1.14-4.83L1.15 6.12l4.9-.42L8 1.15Z" />
        </svg>
      ))}
    </span>
  );
}

function Quote({ text, open, onOpen, full }: { text: string; open: boolean; onOpen: () => void; full: boolean }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || open || full) return;
    const measure = () => setOverflows(element.scrollHeight > element.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [full, open, text]);

  return (
    <>
      <p ref={ref} className={`mt-3 text-sm italic leading-6 text-sage ${full || open ? "" : "line-clamp-3"}`}>{text}</p>
      {!full && overflows && !open ? (
        <button
          type="button"
          className="mt-1 text-sm text-[#04569d] underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          onClick={onOpen}
        >
          Read more
        </button>
      ) : null}
    </>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path
        d={direction === "left" ? "M11.5 3.5 6 9l5.5 5.5" : "M6.5 3.5 12 9l-5.5 5.5"}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function useSlidesToShow() {
  const [count, setCount] = useState(3);

  useLayoutEffect(() => {
    const compact = window.matchMedia("(max-width: 1023px)");
    const update = () => setCount(compact.matches ? 1 : 3);
    update();
    compact.addEventListener("change", update);
    return () => compact.removeEventListener("change", update);
  }, []);

  return count;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}

export function HomeReviewSlider() {
  const shop = useShop();
  const reviews = shop.state.reviews.filter((review) => review.status === "approved");
  const visible = useSlidesToShow();
  const reduced = useReducedMotion();
  const count = reviews.length;
  const canSlide = count > visible;
  const [position, setPosition] = useState(visible);
  const [animate, setAnimate] = useState(true);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const stopped = reduced || userPaused || hoverPaused || focusPaused || hidden;

  const slides = useMemo(() => {
    if (!count) return [];
    if (!canSlide) return reviews;
    return [...reviews.slice(-visible), ...reviews, ...reviews.slice(0, visible)];
  }, [canSlide, count, reviews, visible]);

  useLayoutEffect(() => {
    setAnimate(false);
    setPosition(canSlide ? visible : 0);
  }, [canSlide, visible, count]);

  useEffect(() => {
    if (!animate) {
      const frame = requestAnimationFrame(() => setAnimate(true));
      return () => cancelAnimationFrame(frame);
    }
  }, [animate, position]);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (!canSlide || stopped) return;
    const timer = window.setInterval(() => {
      setAnimate(true);
      setPosition((current) => current + 1);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [canSlide, stopped]);

  if (!count) return null;

  const first = canSlide ? (((position - visible) % count) + count) % count : 0;
  const status = `Review ${first + 1} of ${count}`;

  function settle(next: number) {
    if (!canSlide) return;
    if (next >= count + visible) {
      setAnimate(false);
      setPosition(next - count);
      return;
    }
    if (next < visible) {
      setAnimate(false);
      setPosition(next + count);
    }
  }

  function step(delta: number) {
    if (!canSlide) return;
    setAnimate(!reduced);
    setPosition((current) => {
      const next = current + delta;
      if (!reduced) return next;
      if (next >= count + visible) return next - count;
      if (next < visible) return next + count;
      return next;
    });
  }

  const controlClass = "grid size-11 place-items-center rounded-full border border-line bg-white text-ink shadow-[0_4px_16px_rgba(28,33,32,0.08)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest";

  return (
    <section
      className="mx-auto mb-12 mt-10 max-w-[1190px] px-4 lg:px-10"
      aria-roledescription="carousel"
      aria-labelledby="home-reviews-heading"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHoverPaused(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setHoverPaused(false);
      }}
      onFocusCapture={(event) => {
        const target = event.target;
        if (!(target instanceof HTMLElement)) return;
        requestAnimationFrame(() => {
          if (target.matches(":focus-visible")) setFocusPaused(true);
        });
      }}
      onBlurCapture={(event) => {
        const next = event.relatedTarget;
        if (!(next instanceof Node) || !event.currentTarget.contains(next)) setFocusPaused(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          step(-1);
        }
        if (event.key === "ArrowRight") {
          event.preventDefault();
          step(1);
        }
      }}
    >
      <div className="mb-6 text-center">
        <h2 id="home-reviews-heading" className="type-page-title">Customer reviews</h2>
        <span className="section-rule" />
      </div>

      <div className="relative lg:px-12">
        {canSlide ? (
          <button type="button" className={`absolute left-0 top-1/2 z-10 hidden -translate-y-1/2 lg:grid ${controlClass}`} aria-label="Previous review" onClick={() => step(-1)}>
            <Chevron direction="left" />
          </button>
        ) : null}

        <div className="overflow-hidden py-1">
          <div
            className="flex"
            style={{
              transform: `translateX(-${(position * 100) / slides.length}%)`,
              transition: animate && !reduced ? "transform 500ms ease" : "none",
              width: `${(slides.length * 100) / visible}%`,
            }}
            onTransitionEnd={(event) => {
              if (event.target === event.currentTarget && event.propertyName === "transform") settle(position);
            }}
          >
            {slides.map((review, index) => {
              const open = openId === review.id;
              const offscreen = index < position || index >= position + visible;
              const single = visible === 1;
              return (
                <div
                  key={`${review.id}-${index}`}
                  className="min-w-0 px-0 lg:px-3"
                  style={{ flex: "0 0 auto", width: `${100 / slides.length}%` }}
                  aria-hidden={offscreen}
                  inert={offscreen}
                >
                  <article className={`flex w-full flex-col rounded-2xl border border-line bg-white p-6 text-center shadow-[0_8px_24px_rgba(28,33,32,0.06)] ${single || open ? "h-auto" : "h-[232px]"}`}>
                    <span className="mx-auto grid size-11 place-items-center rounded-full bg-[#f6efe2] text-sm font-semibold text-forest" aria-hidden="true">
                      {review.author.trim().charAt(0).toUpperCase()}
                    </span>
                    <div className="mt-3 flex justify-center">
                      <Stars rating={review.rating} />
                    </div>
                    <Quote text={review.text} open={open} full={single} onOpen={() => setOpenId(review.id)} />
                    <p className="mt-auto pt-4 text-sm font-semibold text-ink">{review.author}</p>
                  </article>
                </div>
              );
            })}
          </div>
        </div>

        {canSlide ? (
          <button type="button" className={`absolute right-0 top-1/2 z-10 hidden -translate-y-1/2 lg:grid ${controlClass}`} aria-label="Next review" onClick={() => step(1)}>
            <Chevron direction="right" />
          </button>
        ) : null}
      </div>

      {canSlide ? (
        <div className="mt-4 flex items-center justify-center gap-3">
          <button type="button" className={`lg:hidden ${controlClass}`} aria-label="Previous review" onClick={() => step(-1)}>
            <Chevron direction="left" />
          </button>
          {!reduced ? (
            <button
              type="button"
              className="inline-flex h-11 items-center rounded-full border border-line px-4 text-sm text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              aria-pressed={userPaused}
              onClick={() => setUserPaused((value) => !value)}
            >
              {userPaused ? "Play reviews" : "Pause reviews"}
            </button>
          ) : null}
          <button type="button" className={`lg:hidden ${controlClass}`} aria-label="Next review" onClick={() => step(1)}>
            <Chevron direction="right" />
          </button>
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">{status}</p>
    </section>
  );
}
