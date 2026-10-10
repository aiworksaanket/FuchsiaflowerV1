import Link from "next/link";
import { ARRANGEMENTS, FLOWER_TYPES, OCCASIONS, PRODUCTS } from "@/lib/catalog";
import { HomeHeroBanner } from "./home-hero-banner";
import { HomeReviewSlider } from "./home-review-slider";
import { ProductCard } from "./product-card";

const sellers = PRODUCTS.filter((product) => product.bestSeller).slice(0, 4);
const arrivals = PRODUCTS.filter((product) => product.isNew).slice(0, 4);

function Title({ id, children }: { id: string; children: string }) {
  return (
    <div className="mb-6 text-center">
      <h2 id={id} className="type-page-title">{children}</h2>
      <span className="section-rule" />
    </div>
  );
}

export function HomeView() {
  return (
    <main>
      <HomeHeroBanner />

      <section className="mx-auto max-w-[1440px] px-4 py-8 lg:px-10" aria-labelledby="occasions-heading">
        <Title id="occasions-heading">Shop by occasion</Title>
        <div className="occasion-row flex gap-4 overflow-x-auto pb-2 md:justify-center">
          {OCCASIONS.map((occasion) => (
            <Link key={occasion.slug} href={`/occasions/${occasion.slug}`} className="w-[140px] shrink-0 text-center sm:w-[155px]">
              <img src={occasion.image} alt="" className="occasion-photo aspect-square w-full object-cover" style={{ borderRadius: "30%" }} />
              <span className="mt-2 block text-sm text-black">{occasion.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-6 lg:px-10" aria-labelledby="sellers-heading">
        <Title id="sellers-heading">Best sellers</Title>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {sellers.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
        <p className="mt-4 text-center"><Link href="/best-sellers" className="text-sm underline underline-offset-4">View all best sellers</Link></p>
      </section>

      <section className="mx-auto grid max-w-[1440px] items-center gap-6 px-4 py-8 md:grid-cols-2 lg:px-10">
        <img src="/products/peach-roses-01.webp" alt="Peach roses arranged in a glass vase" className="aspect-[5/4] w-full rounded-[10px] object-cover" />
        <div>
          <h2 className="type-page-title">Featured floral edit</h2>
          <span className="section-rule !mx-0" />
          <p className="mt-4 max-w-md text-sm leading-relaxed">A vase arrangement that is already in water, plus the week’s orchid if you want something that stays on the desk. Photographs here are stand-ins until a studio set replaces them.</p>
          <Link href="/products/peach-roses-in-glass" className="mt-5 inline-flex h-11 items-center rounded-full bg-black px-6 text-white">View the vase</Link>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-8 lg:px-10" aria-labelledby="types-heading">
        <Title id="types-heading">Shop by flower</Title>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
          {FLOWER_TYPES.map((type) => (
            <Link key={type.id} href={`/flowers/${type.id}`} className="overflow-hidden rounded-[10px] p-3 text-center" style={{ background: "#ffefd5" }}>
              <img src={type.image} alt="" className="mx-auto aspect-square w-full rounded-[10px] object-cover" />
              <span className="type-nav-secondary mt-2 block font-medium">{type.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-4 lg:px-10">
        <Link href="/occasions/birthday" className="grid overflow-hidden rounded-[10px] bg-[#fff7ea] md:grid-cols-[1.1fr_1fr]">
          <img src="/banners/birthday.webp" alt="Apricot and cream gerberas wrapped for a birthday" className="h-56 w-full object-cover md:h-full" />
          <span className="flex flex-col justify-center px-6 py-8">
            <span className="type-page-title">Birthday flowers</span>
            <span className="mt-2 max-w-sm text-sm leading-relaxed">Open colour for a celebration. The bunch is the gift — this shop does not add cakes or hampers.</span>
            <span className="mt-4 inline-flex h-11 w-fit items-center rounded-full bg-black px-6 text-white">Shop birthday</span>
          </span>
        </Link>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-8 lg:px-10" aria-labelledby="everyone-heading">
        <Title id="everyone-heading">Flowers for everyone</Title>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            ["Anniversary", "/occasions/anniversary", "/occasions/anniversary.webp"],
            ["Love & Romance", "/occasions/love", "/occasions/love.webp"],
            ["Thank you", "/occasions/thank-you", "/occasions/thank-you.webp"],
            ["Congratulations", "/occasions/congratulations", "/occasions/congratulations.webp"],
          ].map(([label, href, image]) => (
            <Link key={label} href={href} className="block text-center">
              <img src={image} alt="" className="aspect-square w-full rounded-[10px] object-cover" />
              <span className="type-nav-secondary mt-2 block font-medium">{label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-[#f9f9f9] py-10">
        <div className="mx-auto max-w-[1440px] px-4 lg:px-10">
          <Title id="arrangements-heading">Flower arrangements</Title>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ARRANGEMENTS.map((item) => (
              <Link key={item.id} href={`/arrangements/${item.id}`} className="overflow-hidden rounded-[20px] border border-[#efefef] bg-white">
                <img src={item.image} alt="" className="aspect-square w-full object-cover" />
                <span className="block px-3 py-3">
                  <span className="type-block-title block">{item.label}</span>
                  <span className="mt-1 block text-sm text-sage">{item.text}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-8 lg:px-10" aria-labelledby="arrivals-heading">
        <Title id="arrivals-heading">New arrivals</Title>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {arrivals.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-6 lg:px-10" aria-labelledby="feeling-heading">
        <Title id="feeling-heading">Flowers for every feeling</Title>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {OCCASIONS.filter((item) => ["get-well", "sympathy", "love", "thank-you"].includes(item.slug)).map((occasion) => (
            <Link key={occasion.slug} href={`/occasions/${occasion.slug}`} className="rounded-[10px] border border-line p-4">
              <span className="type-block-title block">{occasion.label}</span>
              <span className="mt-1 block text-sm leading-relaxed text-sage">{occasion.text}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-3 px-4 py-4 md:grid-cols-2 lg:px-10">
        <Link href="/flowers/tulips" className="relative block h-64 overflow-hidden rounded-[10px]">
          <img src="/banners/tulips.webp" alt="" className="h-full w-full object-cover" />
          <span className="type-button absolute bottom-4 left-4 rounded-full bg-white px-4 py-2 font-medium">Seasonal tulips</span>
        </Link>
        <Link href="/flowers/seasonal" className="relative block h-64 overflow-hidden rounded-[10px]">
          <img src="/banners/seasonal.webp" alt="" className="h-full w-full object-cover" />
          <span className="type-button absolute bottom-4 left-4 rounded-full bg-white px-4 py-2 font-medium">This week’s stems</span>
        </Link>
      </section>

      <HomeReviewSlider />

      <section className="bg-[#f9f9f9] py-10">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="type-section-title text-[30px]">Development offers</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed">NOTE10, ROSE200, and ORCHID15 are local coupons. They are not a live promotion, and a failed simulated payment does not use them up.</p>
          <Link href="/offers" className="mt-5 inline-flex h-[60px] items-center bg-forest px-10 text-lg text-white">See the rules</Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-8 px-4 py-12 md:grid-cols-[1.2fr_1fr] lg:px-10">
        <div>
          <h2 className="type-page-title">A flower shop, not a gift mall</h2>
          <span className="section-rule !mx-0" />
          <p className="mt-4 max-w-xl text-sm leading-relaxed">FuchsiaFlower lists flowers, bouquets, and arrangements only. The photographs on this version are stand-ins until a real studio set replaces them. Nothing here is a live delivery promise.</p>
        </div>
        <ul className="grid gap-4 text-sm leading-relaxed sm:grid-cols-2">
          <li className="rounded-[10px] border border-line p-4">Pincode, date, and slot are checked against a labeled mock list.</li>
          <li className="rounded-[10px] border border-line p-4">Same-day orders wait for a store confirmation. They are not confirmed automatically.</li>
          <li className="rounded-[10px] border border-line p-4">Guest checkout stays open. Sign-in is stored in this browser only.</li>
          <li className="rounded-[10px] border border-line p-4">One coupon per order. Delivery fees are never discounted.</li>
        </ul>
      </section>

      <section className="border-t border-line py-10">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-4 md:grid-cols-3 lg:px-10">
          <article>
            <h2 className="type-subsection">How to choose</h2>
            <p className="mt-2 text-sm leading-relaxed">Start with the occasion if you know the day, or the flower if you know the person. Each product lists what is actually in the bunch.</p>
          </article>
          <article>
            <h2 className="type-subsection">Care</h2>
            <p className="mt-2 text-sm leading-relaxed">Recut the stems, change the water, and keep the bunch out of harsh sun. Orchids want light, not a full vase of water on the crown.</p>
            <Link href="/care" className="mt-2 inline-block text-sm text-[#04569d] underline">Read more</Link>
          </article>
          <article>
            <h2 className="type-subsection">Same-day, in this build</h2>
            <p className="mt-2 text-sm leading-relaxed">A few mock pincodes allow today before 2:00 PM, and only for flowers marked same-day. After a simulated payment the order waits for confirmation.</p>
          </article>
        </div>
      </section>
    </main>
  );
}
