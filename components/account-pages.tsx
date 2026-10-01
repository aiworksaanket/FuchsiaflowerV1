"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { getProductById } from "@/lib/catalog";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/seed";
import { inr } from "@/lib/format";
import { useShop } from "./shop-provider";

export function AccountHome() {
  const shop = useShop();
  if (!shop.user) return <Gate />;
  return (
    <AccountFrame>
      <h1 className="text-[22px] font-bold text-black">Hello, {shop.user.name}</h1>
      <p className="mt-3 max-w-xl text-sm text-sage">This account lives in local storage. It is not production authentication.</p>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {[
          ["/account/profile", "Profile"],
          ["/account/addresses", "Saved addresses"],
          ["/account/orders", "Order history"],
          ["/account/reviews", "Reviews"],
          ["/wishlist", "Wishlist"],
        ].map(([href, label]) => (
          <li key={href}><Link href={href} className="block border border-line px-4 py-5 text-base font-bold">{label}</Link></li>
        ))}
      </ul>
    </AccountFrame>
  );
}

export function SignInForm() {
  const shop = useShop();
  const router = useRouter();
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-[22px] font-bold text-black">Sign in</h1>
      <p className="mt-3 text-sm text-sage">Prototype only. Try {DEMO_EMAIL} / {DEMO_PASSWORD}. The password is stored in this browser in plain text.</p>
      <form className="mt-6 space-y-3" onSubmit={(event) => { event.preventDefault(); const message = shop.signIn(email, password); setError(message ?? ""); if (!message) router.push("/account"); }}>
        <label className="block text-sm">Email<input className="mt-1 h-11 w-full border border-line px-3" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label className="block text-sm">Password<input type="password" className="mt-1 h-11 w-full border border-line px-3" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        {error ? <p className="text-sm text-rose" role="alert">{error}</p> : null}
        <button className="h-12 w-full bg-forest text-paper">Sign in</button>
      </form>
      <Link href="/account/register" className="mt-4 inline-block text-sm underline">Create a prototype account</Link>
    </main>
  );
}

export function RegisterForm() {
  const shop = useShop();
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  function submit(event: FormEvent) {
    event.preventDefault();
    if (form.name.length < 2 || !/^[6-9]\d{9}$/.test(form.phone) || form.password.length < 6) {
      setError("Use a name, a 10-digit mobile, and a password of at least 6 characters.");
      return;
    }
    const message = shop.register(form);
    setError(message ?? "");
    if (!message) router.push("/account");
  }
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-[22px] font-bold text-black">Register</h1>
      <p className="mt-3 text-sm text-sage">Creates a local account in this browser. It is not a secure registration system.</p>
      <form className="mt-6 space-y-3" onSubmit={submit}>
        {(["name", "email", "phone", "password"] as const).map((key) => (
          <label key={key} className="block text-sm capitalize">{key}
            <input type={key === "password" ? "password" : "text"} className="mt-1 h-11 w-full border border-line px-3" value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} />
          </label>
        ))}
        {error ? <p className="text-sm text-rose" role="alert">{error}</p> : null}
        <button className="h-12 w-full bg-forest text-paper">Create account</button>
      </form>
    </main>
  );
}

export function ProfileForm() {
  const shop = useShop();
  const user = shop.user;
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  if (!user) return <Gate />;
  return (
    <AccountFrame>
      <h1 className="text-[22px] font-bold">Profile</h1>
      <form className="mt-6 max-w-md space-y-3" onSubmit={(event) => { event.preventDefault(); shop.updateProfile({ name, phone }); }}>
        <label className="block text-sm">Name<input className="mt-1 h-11 w-full border border-line px-3" value={name} onChange={(event) => setName(event.target.value)} /></label>
        <label className="block text-sm">Phone<input className="mt-1 h-11 w-full border border-line px-3" value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
        <p className="text-sm text-sage">{user.email}</p>
        <button className="h-11 bg-forest px-5 text-paper">Save</button>
      </form>
    </AccountFrame>
  );
}

export function AddressBook() {
  const shop = useShop();
  const [line1, setLine1] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  if (!shop.user) return <Gate />;
  const mine = shop.state.addresses.filter((address) => address.userId === shop.user?.id);
  return (
    <AccountFrame>
      <h1 className="text-[22px] font-bold">Addresses</h1>
      <ul className="mt-6 space-y-3">
        {mine.length === 0 ? <li>No saved addresses.</li> : mine.map((address) => (
          <li key={address.id} className="flex items-start justify-between gap-4 border border-line p-4">
            <span>{address.line1}, {address.city} {address.pincode}</span>
            <button className="text-sm underline" onClick={() => shop.deleteAddress(address.id)}>Remove</button>
          </li>
        ))}
      </ul>
      <form className="mt-6 grid max-w-md gap-3" onSubmit={(event) => { event.preventDefault(); shop.saveAddress({ label: "Home", line1, city, pincode, recipientName: shop.user!.name, recipientPhone: shop.user!.phone }); setLine1(""); }}>
        <input required placeholder="Address" value={line1} onChange={(event) => setLine1(event.target.value)} className="h-11 border border-line px-3" aria-label="Address" />
        <input required placeholder="City" value={city} onChange={(event) => setCity(event.target.value)} className="h-11 border border-line px-3" aria-label="City" />
        <input required placeholder="Pincode" value={pincode} onChange={(event) => setPincode(event.target.value)} className="h-11 border border-line px-3" aria-label="Pincode" />
        <button className="h-11 bg-forest text-paper">Save address</button>
      </form>
    </AccountFrame>
  );
}

export function OrderHistory() {
  const shop = useShop();
  if (!shop.user) return <Gate />;
  const orders = shop.state.orders.filter((order) => order.userId === shop.user?.id || order.email.toLowerCase() === shop.user?.email.toLowerCase());
  return (
    <AccountFrame>
      <h1 className="text-[22px] font-bold">Orders</h1>
      {orders.length === 0 ? <p className="mt-4">No orders yet.</p> : (
        <ul className="mt-6 divide-y divide-line">
          {orders.map((order) => (
            <li key={order.id} className="flex items-center justify-between py-4">
              <span><Link href={`/account/orders/${order.id}`} className="text-base font-bold">{order.id}</Link><span className="mt-1 block text-sm text-sage">{order.paymentStatus} · {order.fulfilmentStatus}</span></span>
              <span>{inr(order.total)}</span>
            </li>
          ))}
        </ul>
      )}
    </AccountFrame>
  );
}

export function ReviewList() {
  const shop = useShop();
  if (!shop.user) return <Gate />;
  const reviews = shop.state.reviews.filter((review) => review.userId === shop.user?.id);
  return (
    <AccountFrame>
      <h1 className="text-[22px] font-bold">Your reviews</h1>
      {reviews.length === 0 ? <p className="mt-4">No reviews yet. They can be written from a delivered order.</p> : (
        <ul className="mt-6 space-y-4">
          {reviews.map((review) => {
            const product = getProductById(review.productId);
            return <li key={review.id} className="border border-line p-4"><p className="text-sm uppercase tracking-[0.12em] text-sage">{review.status}</p><p className="mt-2">{product?.name} · {review.rating}/5</p><p className="mt-1">{review.text}</p></li>;
          })}
        </ul>
      )}
    </AccountFrame>
  );
}

export function WishlistPage() {
  const shop = useShop();
  const items = shop.state.wishlist.map((id) => getProductById(id)).filter((item): item is NonNullable<typeof item> => Boolean(item));
  return (
    <main className="mx-auto max-w-[1440px] px-4 py-10 lg:px-8">
      <h1 className="text-[22px] font-bold text-black">Wishlist</h1>
      {items.length === 0 ? <p className="mt-4">Nothing saved yet. Hearts on the flowers will keep them here, in this browser.</p> : (
        <ul className="mt-8 divide-y divide-line">
          {items.map((product) => (
            <li key={product.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
              <Link href={`/products/${product.slug}`} className="flex items-center gap-4"><img src={product.images[0]} alt="" className="h-24 w-16 object-cover" />{product.name}</Link>
              <span className="flex gap-3">
                <button className="h-11 border border-forest px-4" onClick={() => shop.add(product.id, 1)}>Move to bag</button>
                <button className="h-11 px-3 text-sm underline" onClick={() => shop.toggleWish(product.id)}>Remove</button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

function Gate() {
  return <main className="mx-auto max-w-lg px-4 py-16"><h1 className="text-[22px] font-bold">Sign in to see this page</h1><Link href="/account/sign-in" className="mt-4 inline-block underline">Sign in</Link></main>;
}

function AccountFrame({ children }: { children: React.ReactNode }) {
  const shop = useShop();
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between text-sm">
        <Link href="/account">Account</Link>
        <button className="underline" onClick={shop.signOut}>Sign out</button>
      </div>
      {children}
    </main>
  );
}
