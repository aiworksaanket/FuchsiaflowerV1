import Link from "next/link";
import { ARRANGEMENTS, FLOWER_TYPES, OCCASIONS, PRODUCTS } from "@/lib/catalog";
import { ProductCard } from "./product-card";

const sellers = PRODUCTS.filter((product) => product.bestSeller).slice(0, 4);
const arrivals = PRODUCTS.filter((product) => product.isNew).slice(0, 4);

const BANNERS = [
  { href: "/flowers", image: "/flowers/wrap-blush.jpg", title: "Life feels better with flowers", alt: "A blush mixed bouquet wrapped in paper" },
  { href: "/best-sellers", image: "/flowers/rose-detail.jpg", title: "Best sellers", alt: "A close view of red roses" },
  { href: "/same-day", image: "/flowers/lily.jpg", title: "Same-day flowers", alt: "White lilies" },
  { href: "/new-arrivals", image: "/flowers/orchid.jpg", title: "New arrivals", alt: "A pink orchid stem" },
];

const PASTELS = ["#fef7da", "#ffeded", "#e4eefa", "#f0e6ff", "#ffefd5", "#edf8da", "#fff7ea"];

function Title({ id, children }: { id: string; children: string }) {
  return (
    <div className="mb-6 text-center">
      <h2 id={id} className="text-[22px] font-bold text-black">{children}</h2>
      <span className="section-rule" />
    </div>
  );
}

export function HomeView() {
  return (
    <main>
      <section className="mx-auto max-w-[1440px] px-4 py-4 lg:px-10" aria-label="Featured">
        <div className="flex gap-3 overflow-x-auto pb-1 md:grid md:grid-cols-4 md:overflow-visible">
          {BANNERS.map((banner) => (
            <Link key={banner.href} href={banner.href} className="relative block h-[280px] w-[78%] shrink-0 overflow-hidden rounded-[10px] md:h-[324px] md:w-auto">
              <img src={banner.image} alt={banner.alt} className="h-full w-full object-cover" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/45 to-black/10" />
              <span className="absolute bottom-5 left-4 right-4 text-white">
                <span className="block max-w-[16ch] text-2xl font-bold leading-tight">{banner.title}</span>
                <span className="mt-3 inline-flex h-9 items-center rounded-full bg-white px-4 text-sm text-black">Shop now</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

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
        <img src="/flowers/vase-peach.jpg" alt="Peach roses arranged in a glass vase" className="aspect-[5/4] w-full rounded-[10px] object-cover" />
        <div>
          <h2 className="text-[22px] font-bold">Featured floral edit</h2>
          <span className="section-rule !mx-0" />
          <p className="mt-4 max-w-md text-sm leading-relaxed">A vase arrangement that is already in water, plus the week’s orchid if you want something that stays on the desk. Photographs here are stand-ins until a studio set replaces them.</p>
          <Link href="/products/peach-roses-in-glass" className="mt-5 inline-flex h-11 items-center rounded-full bg-black px-6 text-white">View the vase</Link>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-8 lg:px-10" aria-labelledby="types-heading">
        <Title id="types-heading">Shop by flower</Title>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
          {FLOWER_TYPES.map((type, index) => (
            <Link key={type.id} href={`/flowers/${type.id}`} className="overflow-hidden rounded-[10px] p-3 text-center" style={{ background: PASTELS[index % PASTELS.length] }}>
              <img src={type.image} alt="" className="mx-auto aspect-square w-full rounded-[10px] object-cover" />
              <span className="mt-2 block text-sm font-bold">{type.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-4 lg:px-10">
        <Link href="/occasions/birthday" className="grid overflow-hidden rounded-[10px] bg-[#fff7ea] md:grid-cols-[1.1fr_1fr]">
          <img src="/flowers/gerbera.jpg" alt="Bright gerberas" className="h-56 w-full object-cover md:h-full" />
          <span className="flex flex-col justify-center px-6 py-8">
            <span className="text-[22px] font-bold">Birthday flowers</span>
            <span className="mt-2 max-w-sm text-sm leading-relaxed">Open colour for a celebration. The bunch is the gift — this shop does not add cakes or hampers.</span>
            <span className="mt-4 inline-flex h-11 w-fit items-center rounded-full bg-black px-6 text-white">Shop birthday</span>
          </span>
        </Link>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-8 lg:px-10" aria-labelledby="everyone-heading">
        <Title id="everyone-heading">Flowers for everyone</Title>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            ["Anniversary", "/occasions/anniversary", "/flowers/vase-peach.jpg"],
            ["Love & Romance", "/occasions/love", "/flowers/rose-detail.jpg"],
            ["Thank you", "/occasions/thank-you", "/flowers/wrap-blush.jpg"],
            ["Congratulations", "/occasions/congratulations", "/flowers/orchid.jpg"],
          ].map(([label, href, image]) => (
            <Link key={label} href={href} className="block text-center">
              <img src={image} alt="" className="aspect-square w-full rounded-[10px] object-cover" />
              <span className="mt-2 block text-sm font-bold">{label}</span>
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
                  <span className="block text-[17px] font-bold">{item.label}</span>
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
              <span className="block text-[17px] font-bold">{occasion.label}</span>
              <span className="mt-1 block text-sm leading-relaxed text-sage">{occasion.text}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-3 px-4 py-4 md:grid-cols-2 lg:px-10">
        <Link href="/flowers/tulips" className="relative block h-64 overflow-hidden rounded-[10px]">
          <img src="/flowers/tulip-stripe.jpg" alt="" className="h-full w-full object-cover" />
          <span className="absolute bottom-4 left-4 rounded-full bg-white px-4 py-2 text-sm font-bold">Seasonal tulips</span>
        </Link>
        <Link href="/flowers/seasonal" className="relative block h-64 overflow-hidden rounded-[10px]">
          <img src="/flowers/iris.jpg" alt="" className="h-full w-full object-cover" />
          <span className="absolute bottom-4 left-4 rounded-full bg-white px-4 py-2 text-sm font-bold">This week’s stems</span>
        </Link>
      </section>

      <section className="bg-[#f9f9f9] py-10">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-[30px] font-bold">Development offers</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed">NOTE10, ROSE200, and ORCHID15 are local coupons. They are not a live promotion, and a failed simulated payment does not use them up.</p>
          <Link href="/offers" className="mt-5 inline-flex h-[60px] items-center bg-forest px-10 text-lg text-white">See the rules</Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-8 px-4 py-12 md:grid-cols-[1.2fr_1fr] lg:px-10">
        <div>
          <h2 className="text-[22px] font-bold">A flower shop, not a gift mall</h2>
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
            <h2 className="text-lg font-bold">How to choose</h2>
            <p className="mt-2 text-sm leading-relaxed">Start with the occasion if you know the day, or the flower if you know the person. Each product lists what is actually in the bunch.</p>
          </article>
          <article>
            <h2 className="text-lg font-bold">Care</h2>
            <p className="mt-2 text-sm leading-relaxed">Recut the stems, change the water, and keep the bunch out of harsh sun. Orchids want light, not a full vase of water on the crown.</p>
            <Link href="/care" className="mt-2 inline-block text-sm text-[#04569d] underline">Read more</Link>
          </article>
          <article>
            <h2 className="text-lg font-bold">Same-day, in this build</h2>
            <p className="mt-2 text-sm leading-relaxed">A few mock pincodes allow today before 2:00 PM, and only for flowers marked same-day. After a simulated payment the order waits for confirmation.</p>
          </article>
        </div>
      </section>
    </main>
  );
}
