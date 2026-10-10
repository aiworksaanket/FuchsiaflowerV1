"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useId, useMemo, useRef, useState } from "react";
import { ChevronDown, Heart, MapPin, Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { ARRANGEMENTS, FLOWER_TYPES, OCCASIONS, getProductById } from "@/lib/catalog";
import { findPincode } from "@/lib/delivery";
import { inr } from "@/lib/format";
import { suggestions } from "@/lib/search";
import { cartQuote } from "@/lib/shop";
import { Wordmark } from "./mark";
import { PageTransition } from "./page-transition";
import { Presence } from "./presence";
import { useShop } from "./shop-provider";

function shopLinks(menu: "flowers" | "occasions" | "arrangements") {
  if (menu === "flowers") return FLOWER_TYPES.map((item) => ({ id: item.id, label: item.label, href: `/flowers/${item.id}` }));
  if (menu === "occasions") return OCCASIONS.map((item) => ({ id: item.slug, label: item.label, href: `/occasions/${item.slug}` }));
  return ARRANGEMENTS.map((item) => ({ id: item.id, label: item.label, href: `/arrangements/${item.id}` }));
}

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
  const shopNavRef = useRef<HTMLElement>(null);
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

  useEffect(() => {
    if (!menu) return;
    const onPointerDown = (event: PointerEvent) => {
      if (shopNavRef.current?.contains(event.target as Node)) return;
      setMenu(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [menu]);

  return (
    <div className="min-h-screen bg-white pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] lg:pb-0">
      <div className="site-promo type-promo bg-forest pt-[env(safe-area-inset-top,0px)] text-center text-white">
        <p className="mx-auto flex h-9 max-w-[1440px] items-center justify-center px-4">Flower delivery across selected Indian cities in this prototype</p>
      </div>
      <header className="site-header sticky top-[env(safe-area-inset-top,0px)] z-40 overflow-visible border-b border-line bg-white">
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
              <span className="type-caption block text-sage">Deliver to</span>
              <span className="type-nav-secondary block font-semibold">{area ? `${area.area}, ${area.city}` : "Delivery location?"}</span>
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
        <nav ref={shopNavRef} className="mx-auto hidden w-full max-w-[1440px] items-center justify-between border-t border-[#f1f1f1] px-4 pb-2 pt-1 lg:flex lg:px-10" aria-label="Shop">
          {NAV.map((item) =>
            item.menu ? (
              <div key={item.label} className="relative">
                <button
                  className={`type-nav-primary press inline-flex h-11 items-center gap-1 !font-semibold ${menu === item.menu ? "text-forest" : "!text-black"}`}
                  aria-expanded={menu === item.menu}
                  aria-haspopup="menu"
                  aria-controls={`${item.menu}-menu`}
                  onClick={() => setMenu((current) => (current === item.menu ? null : item.menu))}
                >
                  {item.label}
                  <ChevronDown size={12} aria-hidden className={`transition-transform duration-200 ease-out ${menu === item.menu ? "rotate-180" : ""}`} />
                </button>
                {menu === item.menu ? (
                  <div id={`${item.menu}-menu`} className="shop-drop absolute left-0 top-full z-50 min-w-[250px] bg-white py-[15px] shadow-[0_6px_12px_rgba(0,0,0,0.18)]" role="menu">
                    <ul className="m-0 list-none p-0">
                      {shopLinks(item.menu).map((link) => (
                        <li key={link.id} className="ml-2.5 leading-[34px]">
                          <Link
                            href={link.href}
                            role="menuitem"
                            className="type-nav-secondary block px-2.5 py-1.5 capitalize transition-colors duration-150 ease-out"
                            onClick={() => setMenu(null)}
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            ) : (
              <Link key={item.label} href={item.href} className="type-nav-primary inline-flex h-11 items-center !font-semibold !text-black" onClick={() => setMenu(null)}>
                {item.label}
              </Link>
            ),
          )}
        </nav>
      </header>
      <PageTransition>{children}</PageTransition>
      <footer className="site-footer mt-16 bg-black text-white">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-10 md:grid-cols-4 lg:px-10">
          <div>
            <p className="type-wordmark text-[1.7rem] !text-white">Fuchsia<span className="text-gold">Flower</span></p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/85">A flower-only shop. Prices are in rupees. Sign-in, payment, and delivery checks on this site are local simulations.</p>
          </div>
          <div>
            <p className="type-footer-heading">Shop</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/flowers" className="hover:text-gold">All flowers</Link></li>
              <li><Link href="/bouquets" className="hover:text-gold">Bouquets</Link></li>
              <li><Link href="/arrangements" className="hover:text-gold">Arrangements</Link></li>
              <li><Link href="/same-day" className="hover:text-gold">Same-day</Link></li>
            </ul>
          </div>
          <div>
            <p className="type-footer-heading">Occasions</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/occasions/birthday" className="hover:text-gold">Birthday</Link></li>
              <li><Link href="/occasions/anniversary" className="hover:text-gold">Anniversary</Link></li>
              <li><Link href="/occasions/love" className="hover:text-gold">Love & Romance</Link></li>
              <li><Link href="/occasions/sympathy" className="hover:text-gold">Sympathy</Link></li>
            </ul>
          </div>
          <div>
            <p className="type-footer-heading">Help</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/care" className="hover:text-gold">Flower care</Link></li>
              <li><Link href="/offers" className="hover:text-gold">Development offers</Link></li>
              <li><Link href="/account/orders" className="hover:text-gold">Orders</Link></li>
              <li><Link href="/cart" className="hover:text-gold">Bag</Link></li>
            </ul>
          </div>
        </div>
      </footer>
      <nav className="site-mobile-nav fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-line bg-white pb-[env(safe-area-inset-bottom,0px)] lg:hidden" aria-label="Mobile">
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
  return <span className="type-caption absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-black px-1 font-semibold text-white">{n}</span>;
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
        className="type-input h-11 w-full rounded-full border border-[#e5e5e5] bg-white pl-10 pr-10"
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
      <button type="button" className="absolute inset-0 z-0" aria-label="Close menu" onClick={onClose} />
      <div className="drawer-left relative z-10 h-full w-[min(100%,22rem)] overflow-auto bg-paper p-5" data-closed={closing ? "" : undefined} role="dialog" aria-modal="true" aria-label="Menu" inert={closing}>
        <div className="flex items-center justify-between">
          <Wordmark compact />
          <button className="press grid h-11 w-11 place-items-center" aria-label="Close menu" onClick={onClose}><X /></button>
        </div>
        <ul className="mt-8 space-y-1">
          {NAV.map((item) => (
            <li key={item.label}><Link href={item.href} className="type-body-lg block py-3" onClick={onClose}>{item.label}</Link></li>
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
      <button type="button" className="absolute inset-0 z-0" aria-label="Close bag" onClick={onClose} />
      <div className="drawer-right relative z-10 ml-auto flex h-full w-[min(100%,26rem)] flex-col bg-paper p-5" data-closed={closing ? "" : undefined} role="dialog" aria-modal="true" aria-label="Bag" inert={closing}>
        <div className="flex items-center justify-between">
          <h2 className="type-page-title">Your bag</h2>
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
                    <Link href={`/products/${product.slug}`} className="type-product-name-wrap font-normal" onClick={onClose}>{product.name}</Link>
                    <p className="type-price-compact">{inr(product.price)}</p>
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
          <h2 id="pin-title" className="type-page-title">Delivery location</h2>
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
