import Link from "next/link";
import { HERO_LAYOUT_TWO } from "@/lib/hero-media";

const tileClass =
  "banner-box relative block w-[78%] max-w-[78%] shrink-0 snap-start overflow-hidden rounded-[10px] md:w-auto md:max-w-none md:min-w-0 md:shrink";

export function HomeHeroBanner() {
  const { video, imageA, imageB } = HERO_LAYOUT_TWO;

  return (
    <section className="banner-section mx-auto max-w-[1440px] px-4 pt-6 lg:px-[15px]" aria-label="Featured">
      <div className="homepage-banner banner-layout-two flex snap-x snap-mandatory gap-[15px] overflow-x-auto overscroll-x-contain pb-1 [-ms-overflow-style:none] [scrollbar-width:none] md:grid md:grid-cols-[2fr_1fr_1fr] md:overflow-visible md:snap-none [&::-webkit-scrollbar]:hidden">
        <Link href={video.href} className={`${tileClass} relative h-[278px] md:h-[324px]`}>
          <img
            src={video.poster}
            alt={video.alt}
            className="hero-banner-static pointer-events-none absolute inset-0 hidden h-full w-full object-cover"
          />
          <video
            className="hero-banner-video pointer-events-none absolute inset-0 h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={video.poster}
            aria-label={video.alt}
          >
            <source src={video.src} type="video/mp4" />
          </video>
        </Link>

        <Link href={imageA.href} className={`${tileClass} h-[278px] md:h-[324px]`}>
          <img src={imageA.src} alt={imageA.alt} className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
        </Link>

        <Link href={imageB.href} className={`${tileClass} h-[278px] md:h-[324px]`}>
          <img src={imageB.src} alt={imageB.alt} className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
        </Link>
      </div>
    </section>
  );
}
