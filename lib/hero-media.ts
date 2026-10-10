/**
 * Homepage hero (banner-layout-two): one video + two side images.
 */
export const HERO_LAYOUT_TWO = {
  video: {
    href: "/flowers",
    poster: "/flowers/wrap-blush.jpg",
    src: "/herovideo.mp4",
    alt: "Featured flower delivery",
  },
  imageA: {
    href: "/arrangements/premium-gift",
    src: "/giftbundle1.png",
    alt: "Gift bundles",
  },
  imageB: {
    href: "/best-sellers",
    src: "/bestseller.png",
    alt: "Best sellers",
  },
} as const;
