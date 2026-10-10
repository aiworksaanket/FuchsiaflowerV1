"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { couponByCode, getProductById } from "@/lib/catalog";
import { seedState, STORAGE_KEY } from "@/lib/seed";
import {
  acceptAlternative,
  addToCart,
  advanceFulfilment,
  availableStock,
  buildOrder,
  canReview,
  cartQuote,
  currentUser,
  nextOrderId,
  publicReviews,
  setQuantity,
  setSameDayOutcome,
  settlePayment,
  toggleWishlist,
  type CheckoutInput,
} from "@/lib/shop";
import type { Address, ShopState } from "@/lib/types";

type ShopApi = {
  ready: boolean;
  state: ShopState;
  notice: string | null;
  user: ReturnType<typeof currentUser>;
  quote: ReturnType<typeof cartQuote>;
  stock: (productId: string) => number;
  setPincode: (code: string) => void;
  add: (productId: string, quantity?: number) => void;
  setQty: (productId: string, quantity: number) => void;
  toggleWish: (productId: string) => void;
  wished: (productId: string) => boolean;
  applyCoupon: (code: string) => string | null;
  clearCoupon: () => void;
  register: (input: { name: string; email: string; phone: string; password: string }) => string | null;
  signIn: (email: string, password: string) => string | null;
  signOut: () => void;
  updateProfile: (input: { name: string; phone: string }) => void;
  saveAddress: (address: Omit<Address, "id" | "userId"> & { id?: string }) => void;
  deleteAddress: (id: string) => void;
  placeOrder: (input: CheckoutInput) => { orderId: string } | { error: string };
  pay: (orderId: string, outcome: "success" | "fail") => void;
  sameDay: (orderId: string, outcome: "confirmed" | "alternative_slot" | "unable", alternative?: { date: string; slot: string }) => void;
  acceptSlot: (orderId: string) => void;
  advance: (orderId: string) => void;
  submitReview: (input: { orderId: string; productId: string; rating: number; text: string; photoDataUrl?: string }) => string | null;
  reviewsFor: (productId: string) => ReturnType<typeof publicReviews>;
  canReview: (orderId: string, productId: string) => boolean;
};

const ShopContext = createContext<ShopApi | null>(null);

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ShopState>(seedState);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    const frame = window.requestAnimationFrame(() => {
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as ShopState;
          setState({ ...seedState(), ...parsed, sold: parsed.sold ?? {} });
        } catch {
          setState(seedState());
        }
      }
      setReady(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [ready, state]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const api = useMemo<ShopApi>(() => {
    const user = currentUser(state);
    return {
      ready,
      state,
      notice,
      user,
      quote: cartQuote(state, false),
      stock: (productId) => availableStock(state, productId),
      setPincode: (code) => setState((current) => ({ ...current, pincode: code })),
      add: (productId, quantity = 1) => {
        setState((current) => {
          const result = addToCart(current, productId, quantity);
          setNotice(result.message);
          return result.state;
        });
      },
      setQty: (productId, quantity) => setState((current) => setQuantity(current, productId, quantity)),
      toggleWish: (productId) => {
        setState((current) => toggleWishlist(current, productId));
        setNotice(state.wishlist.includes(productId) ? "Removed from wishlist." : "Saved to wishlist.");
      },
      wished: (productId) => state.wishlist.includes(productId),
      applyCoupon: (code) => {
        const coupon = couponByCode(code);
        if (!coupon) return "No coupon matches that code.";
        const preview = cartQuote({ ...state, couponCode: coupon.code });
        if (preview.couponError) return preview.couponError;
        setState((current) => ({ ...current, couponCode: coupon.code }));
        setNotice(`${coupon.code} applied.`);
        return null;
      },
      clearCoupon: () => setState((current) => ({ ...current, couponCode: null })),
      register: (input) => {
        if (state.users.some((item) => item.email.toLowerCase() === input.email.toLowerCase())) {
          return "An account with that email already exists in this browser.";
        }
        const id = `user-${Date.now()}`;
        setState((current) => ({
          ...current,
          userId: id,
          users: [...current.users, { id, ...input }],
        }));
        setNotice("Signed in with a local prototype account.");
        return null;
      },
      signIn: (email, password) => {
        const found = state.users.find((item) => item.email.toLowerCase() === email.toLowerCase() && item.password === password);
        if (!found) return "Those details do not match a prototype account.";
        setState((current) => ({ ...current, userId: found.id }));
        setNotice(`Signed in as ${found.name}.`);
        return null;
      },
      signOut: () => {
        setState((current) => ({ ...current, userId: null }));
        setNotice("Signed out of the prototype.");
      },
      updateProfile: (input) =>
        setState((current) => ({
          ...current,
          users: current.users.map((item) => (item.id === current.userId ? { ...item, ...input } : item)),
        })),
      saveAddress: (address) =>
        setState((current) => {
          if (!current.userId) return current;
          if (address.id) {
            return {
              ...current,
              addresses: current.addresses.map((item) => (item.id === address.id ? { ...item, ...address, userId: current.userId! } : item)),
            };
          }
          return {
            ...current,
            addresses: [...current.addresses, { ...address, id: `addr-${Date.now()}`, userId: current.userId }],
          };
        }),
      deleteAddress: (id) => setState((current) => ({ ...current, addresses: current.addresses.filter((item) => item.id !== id) })),
      placeOrder: (input) => {
        const id = nextOrderId();
        let result: { orderId: string } | { error: string } = { error: "Could not place the order." };
        setState((current) => {
          const built = buildOrder(current, input, id);
          if ("error" in built) {
            result = built;
            return current;
          }
          result = { orderId: id };
          return { ...current, orders: [built.order, ...current.orders] };
        });
        return result;
      },
      pay: (orderId, outcome) => {
        setState((current) => settlePayment(current, orderId, outcome));
        setNotice(outcome === "success" ? "Simulated payment recorded. No real charge was made." : "Simulated payment failed. The coupon was not used.");
      },
      sameDay: (orderId, outcome, alternative) => setState((current) => setSameDayOutcome(current, orderId, outcome, alternative)),
      acceptSlot: (orderId) => setState((current) => acceptAlternative(current, orderId)),
      advance: (orderId) => setState((current) => advanceFulfilment(current, orderId)),
      submitReview: (input) => {
        const order = state.orders.find((item) => item.id === input.orderId);
        if (!order || !canReview(state, order, input.productId)) return "A review can be sent only once, for a delivered prototype order you placed.";
        if (input.rating < 1 || input.rating > 5) return "Choose a rating from 1 to 5.";
        if (input.text.trim().length < 8) return "Write a few words about the flowers.";
        const review = {
          id: `rev-${Date.now()}`,
          productId: input.productId,
          orderId: input.orderId,
          userId: state.userId!,
          author: user?.name ?? "Customer",
          rating: input.rating,
          text: input.text.trim(),
          photoDataUrl: input.photoDataUrl,
          status: "pending" as const,
          createdAt: new Date().toISOString(),
        };
        setState((current) => ({ ...current, reviews: [review, ...current.reviews] }));
        setNotice("Review saved as pending. It will not appear publicly in this prototype.");
        return null;
      },
      reviewsFor: (productId) => publicReviews(state.reviews, productId),
      canReview: (orderId, productId) => {
        const order = state.orders.find((item) => item.id === orderId);
        return Boolean(order && canReview(state, order, productId));
      },
    };
  }, [notice, ready, state]);

  return (
    <ShopContext.Provider value={api}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed bottom-[calc(5rem+env(safe-area-inset-bottom,0px))] left-1/2 z-50 -translate-x-1/2 lg:bottom-4">
        <Notice text={notice} />
      </div>
    </ShopContext.Provider>
  );
}

function Notice({ text }: { text: string | null }) {
  const [shown, setShown] = useState(text);
  const [open, setOpen] = useState(Boolean(text));

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (text) {
        setShown(text);
        setOpen(true);
        return;
      }
      setOpen(false);
    });
    return () => cancelAnimationFrame(frame);
  }, [text]);

  if (!shown) return null;

  return (
    <p
      className="toast bg-forest px-4 py-3 text-sm text-paper shadow-[0_12px_30px_rgba(28,33,32,0.18)]"
      data-closed={open ? undefined : ""}
      onTransitionEnd={(event) => {
        if (open || (event.propertyName !== "transform" && event.propertyName !== "opacity")) return;
        setShown(null);
      }}
    >
      {shown}
    </p>
  );
}

export function useShop() {
  const value = useContext(ShopContext);
  if (!value) throw new Error("useShop must be used within ShopProvider");
  return value;
}

export function useOptionalProduct(id: string) {
  return getProductById(id);
}
