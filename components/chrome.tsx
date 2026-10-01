"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useId, useMemo, useState } from "react";
import { ChevronDown, Heart, MapPin, Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { ARRANGEMENTS, FLOWER_TYPES, OCCASIONS, getProductById } from "@/lib/catalog";
import { findPincode } from "@/lib/delivery";
import { inr } from "@/lib/format";
import { suggestions } from "@/lib/search";
import { cartQuote } from "@/lib/shop";
import { Wordmark } from "./mark";
import { Presence } from "./presence";
import { useShop } from "./shop-provider";

const NAV = [
  { href: "/flowers", label: "Flowers", menu: "flowers" as const },
  { href: "/occasions/birthday", label: "Occasions", menu: "occasions" as const },
  { href: "/bouquets", label: "Bouquets" },
  { href: "/arrangements", label: "Arrangements", menu: "arrangements" as const },
  { href: "/same-day", label: "Same-day" },
  { href: "/best-sellers", label: "Best Sellers" },
  { href: "/new-arrivals", label: "New Arrivals" },
];

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const shop = useShop();
  const [menu, setMenu] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [placeOpen, setPlaceOpen] = useState(false);
  const count = shop.state.cart.reduce((sum, line) => sum + line.quantity, 0);
  const area = findPincode(shop.state.pincode);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenu(null);
        setDrawer(false);
        setCartOpen(false);
        setPlaceOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="min-h-screen bg-white pb-16 lg:pb-0">
      <div className="bg-forest text-center text-[13px] text-white">
        <p className="mx-auto flex h-9 max-w-[1440px] items-center justify-center px-4">Flower delivery across selected Indian cities in this prototype</p>
      </div>
      <header className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-3 lg:px-10">
          <button className="press grid h-11 w-11 shrink-0 place-items-center lg:hidden" aria-label="Open menu" onClick={() => setDrawer(true)}>
            <Menu />
          </button>
          <Link href="/" className="shrink-0" aria-label="FuchsiaFlower home">
            <Wordmark compact />
          </Link>
          <button className="ml-auto hidden items-center gap-2 text-sm text-ink lg:inline-flex" onClick={() => setPlaceOpen(true)}>
            <MapPin size={18} className="text-gold-deep" aria-hidden />
            <span className="text-left leading-tight">
              <span className="block text-[11px] text-sage">Deliver to</span>
              <span className="block font-bold">{area ? `${area.area}, ${area.city}` : "Delivery location?"}</span>
            </span>
          </button>
          <div className="hidden min-w-[16rem] flex-1 lg:block">
            <SearchField />
          </div>
          <nav className="flex items-center gap-1" aria-label="Account and bag">
            <Link href="/wishlist" className="press relative grid h-11 w-11 place-items-center" aria-label={`Wishlist, ${shop.state.wishlist.length} saved`}>
              <Heart size={22} strokeWidth={1.5} />
              <Count n={shop.state.wishlist.length} />
            </Link>
            <Link href={shop.user ? "/account" : "/account/sign-in"} className="hidden items-center gap-2 px-2 text-sm lg:inline-flex" aria-label={shop.user ? "Account" : "Sign in"}>
              <UserRound size={22} strokeWidth={1.5} />
              <span>{shop.user ? "Account" : "Sign in"}</span>
            </Link>
            <Link href={shop.user ? "/account" : "/account/sign-in"} className="grid h-11 w-11 place-items-center lg:hidden" aria-label={shop.user ? "Account" : "Sign in"}>
              <UserRound size={22} strokeWidth={1.5} />
            </Link>
            <button className="press relative grid h-11 w-11 place-items-center" aria-label={`Bag, ${count} items`} onClick={() => setCartOpen(true)}>
              <ShoppingBag size={22} strokeWidth={1.5} />
              <Count n={count} />
            </button>
          </nav>
        </div>
        <div className="px-4 pb-3 lg:hidden">
          <SearchField />
        </div>
        <nav className="mx-auto hidden max-w-[1440px] items-center justify-center gap-1 px-6 pb-2 lg:flex" aria-label="Shop">
          {NAV.map((item) =>
            item.menu ? (
              <button
                key={item.label}
                className="inline-flex h-11 items-center gap-1 px-3 text-[17px] text-[#222]"
                aria-expanded={menu === item.menu}
                onClick={() => setMenu((current) => (current === item.menu ? null : item.menu))}
              >
                {item.label}
                <ChevronDown size={16} aria-hidden />
              </button>
            ) : (
              <Link key={item.label} href={item.href} className="inline-flex h-11 items-center px-3 text-[17px] text-[#222]" onClick={() => setMenu(null)}>
                {item.label}
              </Link>
            ),
          )}
        </nav>
        {menu ? (
          <div className="menu-panel border-t border-line bg-[#f9f5ec]/80">
            <div className="mx-auto grid max-w-[1440px] gap-2 px-10 py-5 sm:grid-cols-3">
              {(menu === "flowers" ? FLOWER_TYPES : menu === "occasions" ? OCCASIONS.map((item) => ({ id: item.slug, label: item.label, text: item.text, href: `/occasions/${item.slug}` })) : ARRANGEMENTS.map((item) => ({ id: item.id, label: item.label, text: item.text, href: `/arrangements/${item.id}` }))).map((item) => (
                <Link
                  key={item.id}
                  href={"href" in item && item.href ? item.href : `/flowers/${item.id}`}
                  className="block rounded-md px-3 py-2 hover:bg-white"
                  onClick={() => setMenu(null)}
                >
                  <span className="text-[15px] font-bold text-[#0f1111]">{item.label}</span>
                  <span className="mt-0.5 block text-sm text-sage">{"text" in item ? item.text : ""}</span>
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </header>
      {children}
      <footer className="mt-16 bg-black text-white">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-10 md:grid-cols-4 lg:px-10">
          <div>
            <p className="font-serif text-[1.7rem] tracking-[0.04em]">Fuchsia<span className="text-gold">Flower</span></p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/85">A flower-only shop. Prices are in rupees. Sign-in, payment, and delivery checks on this site are local simulations.</p>
          </div>
          <div>
            <p className="text-xl font-bold">Shop</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/flowers" className="hover:text-gold">All flowers</Link></li>
              <li><Link href="/bouquets" className="hover:text-gold">Bouquets</Link></li>
              <li><Link href="/arrangements" className="hover:text-gold">Arrangements</Link></li>
              <li><Link href="/same-day" className="hover:text-gold">Same-day</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xl font-bold">Occasions</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/occasions/birthday" className="hover:text-gold">Birthday</Link></li>
              <li><Link href="/occasions/anniversary" className="hover:text-gold">Anniversary</Link></li>
              <li><Link href="/occasions/love" className="hover:text-gold">Love & Romance</Link></li>
              <li><Link href="/occasions/sympathy" className="hover:text-gold">Sympathy</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xl font-bold">Help</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/care" className="hover:text-gold">Flower care</Link></li>
              <li><Link href="/offers" className="hover:text-gold">Development offers</Link></li>
              <li><Link href="/account/orders" className="hover:text-gold">Orders</Link></li>
              <li><Link href="/cart" className="hover:text-gold">Bag</Link></li>
            </ul>
          </div>
        </div>
      </footer>
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-white lg:hidden" aria-label="Mobile">
        <Link href="/" className="grid h-14 place-items-center text-xs">Home</Link>
        <button className="press grid h-14 place-items-center text-xs" onClick={() => setDrawer(true)}>Menu</button>
        <button className="press grid h-14 place-items-center text-xs" onClick={() => setCartOpen(true)}>Bag{count ? ` (${count})` : ""}</button>
        <Link href={shop.user ? "/account" : "/account/sign-in"} className="grid h-14 place-items-center text-xs">Account</Link>
      </nav>
      <Presence open={drawer}>
        {(closing) => <MobileDrawer closing={closing} onClose={() => setDrawer(false)} />}
      </Presence>
      <Presence open={cartOpen}>
        {(closing) => <CartDrawer closing={closing} onClose={() => setCartOpen(false)} />}
      </Presence>
      <Presence open={placeOpen}>
        {(closing) => <PincodeDialog closing={closing} onClose={() => setPlaceOpen(false)} />}
      </Presence>
    </div>
  );
}

function Count({ n }: { n: number }) {
  if (!n) return null;
  return <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-black px-1 text-[10px] font-bold text-white">{n}</span>;
}

function SearchField() {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const result = useMemo(() => suggestions(query), [query]);
  const options = [
    ...result.products.map((product) => ({ href: `/products/${product.slug}`, label: product.name })),
    ...result.types.map((label) => ({ href: `/search?q=${encodeURIComponent(label)}`, label })),
    ...result.occasions.map((label) => ({ href: `/search?q=${encodeURIComponent(label)}`, label })),
  ];

  function go(href?: string) {
    const target = href ?? `/search?q=${encodeURIComponent(query)}`;
    setOpen(false);
    router.push(target);
  }

  return (
    <form
      className="relative"
      role="search"
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        if (options[active] && open) go(options[active].href);
        else go();
      }}
    >
      <label className="sr-only" htmlFor="site-search">Search flowers</label>
      <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sage" size={18} aria-hidden />
      <input
        id="site-search"
        value={query}
        role="combobox"
        aria-expanded={open && options.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        placeholder="Search lilies, birthdays, roses"
        className="h-11 w-full rounded-full border border-[#e5e5e5] bg-white pl-10 pr-10 text-sm"
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
          setActive(0);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setActive((index) => Math.min(index + 1, options.length - 1));
          }
          if (event.key === "ArrowUp") {
            event.preventDefault();
            setActive((index) => Math.max(index - 1, 0));
          }
          if (event.key === "Escape") setOpen(false);
        }}
      />
      {query ? (
        <button type="button" className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-2" aria-label="Clear search" onClick={() => setQuery("")}>
          <X size={16} />
        </button>
      ) : null}
      {open && query && options.length ? (
        <ul id={listId} role="listbox" className="suggest absolute z-20 mt-1 w-full rounded-2xl border border-line bg-white py-1 shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
          {options.map((option, index) => (
            <li key={option.href + option.label} role="option" aria-selected={index === active}>
              <button type="button" className={`block w-full px-3 py-2 text-left text-sm ${index === active ? "bg-ivory" : ""}`} onMouseEnter={() => setActive(index)} onClick={() => go(option.href)}>
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </form>
  );
}

function MobileDrawer({ closing, onClose }: { closing: boolean; onClose: () => void }) {
  return (
    <>
      <button className="absolute inset-0" aria-label="Close menu" onClick={onClose} />
      <div className="drawer-left relative z-10 h-full w-[min(100%,22rem)] overflow-auto bg-paper p-5" data-closed={closing ? "" : undefined} role="dialog" aria-modal="true" aria-label="Menu" inert={closing}>
        <div className="flex items-center justify-between">
          <Wordmark compact />
          <button className="press grid h-11 w-11 place-items-center" aria-label="Close menu" onClick={onClose}><X /></button>
        </div>
        <ul className="mt-8 space-y-1">
          {NAV.map((item) => (
            <li key={item.label}><Link href={item.href} className="block py-3 text-[17px]" onClick={onClose}>{item.label}</Link></li>
          ))}
        </ul>
      </div>
    </>
  );
}

function CartDrawer({ closing, onClose }: { closing: boolean; onClose: () => void }) {
  const shop = useShop();
  const quote = cartQuote(shop.state, false);
  return (
    <>
      <button className="absolute inset-0" aria-label="Close bag" onClick={onClose} />
      <div className="drawer-right relative z-10 ml-auto flex h-full w-[min(100%,26rem)] flex-col bg-paper p-5" data-closed={closing ? "" : undefined} role="dialog" aria-modal="true" aria-label="Bag" inert={closing}>
        <div className="flex items-center justify-between">
          <h2 className="text-[22px] font-bold">Your bag</h2>
          <button className="press grid h-11 w-11 place-items-center" aria-label="Close bag" onClick={onClose}><X /></button>
        </div>
        {shop.state.cart.length === 0 ? (
          <p className="mt-10 text-sage">The bag is empty. The flowers are still on the shop floor.</p>
        ) : (
          <ul className="mt-6 flex-1 space-y-4 overflow-auto">
            {shop.state.cart.map((line) => {
              const product = getProductById(line.productId);
              if (!product) return null;
              return (
                <li key={line.productId} className="grid grid-cols-[4.5rem_1fr] gap-3">
                  <img src={product.images[0]} alt="" className="h-20 w-full object-cover" />
                  <div>
                    <Link href={`/products/${product.slug}`} className="font-medium" onClick={onClose}>{product.name}</Link>
                    <p className="text-sm">{inr(product.price)}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button className="press h-11 w-11 border border-line" aria-label={`Decrease ${product.name}`} onClick={() => shop.setQty(line.productId, line.quantity - 1)}>-</button>
                      <span>{line.quantity}</span>
                      <button className="press h-11 w-11 border border-line" aria-label={`Increase ${product.name}`} onClick={() => shop.setQty(line.productId, line.quantity + 1)}>+</button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <div className="border-t border-line pt-4">
          <p className="flex justify-between text-sm"><span>Subtotal</span><span>{inr(quote.subtotal)}</span></p>
          <p className="mt-1 text-xs text-sage">Delivery is calculated at checkout.</p>
          <Link href="/cart" className="press mt-4 block rounded-full border border-black py-3 text-center" onClick={onClose}>View bag</Link>
          <Link href="/checkout" className="press mt-2 block rounded-full bg-black py-3 text-center text-white" onClick={onClose}>Checkout</Link>
        </div>
      </div>
    </>
  );
}

function PincodeDialog({ closing, onClose }: { closing: boolean; onClose: () => void }) {
  const shop = useShop();
  const [code, setCode] = useState(shop.state.pincode);
  const [message, setMessage] = useState("");
  return (
    <div className="grid h-full place-items-center p-4" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <form
        className="modal-panel w-full max-w-md rounded-2xl bg-white p-6 shadow-[0_12px_40px_rgba(0,0,0,0.12)]"
        data-closed={closing ? "" : undefined}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pin-title"
        inert={closing}
        onSubmit={(event) => {
          event.preventDefault();
          const area = findPincode(code);
          if (!area) {
            setMessage("That pincode is not in the development list. Try 560038.");
            return;
          }
          shop.setPincode(area.code);
          onClose();
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="pin-title" className="text-[22px] font-bold">Delivery location</h2>
          <button type="button" aria-label="Close" onClick={onClose}><X /></button>
        </div>
        <p className="mt-2 text-sm text-sage">This checks a mock list. It does not contact a delivery service.</p>
        <label className="mt-4 block text-sm" htmlFor="pincode">Pincode</label>
        <input id="pincode" inputMode="numeric" value={code} onChange={(event) => setCode(event.target.value)} className="mt-1 h-11 w-full border border-line px-3" />
        {message ? <p className="mt-2 text-sm text-rose" role="alert">{message}</p> : null}
        <button className="press mt-4 h-11 rounded-full bg-black px-6 text-white" type="submit">Save pincode</button>
      </form>
    </div>
  );
}
