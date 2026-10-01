import { couponByCode, getProductById } from "./catalog";
import { deliveryCheck } from "./delivery";
import { quote } from "./pricing";
import type { CartLine, Order, Review, ShopState } from "./types";

export function currentUser(state: ShopState) {
  return state.users.find((user) => user.id === state.userId) ?? null;
}

export function cartProducts(state: ShopState) {
  return state.cart
    .map((line) => {
      const product = getProductById(line.productId);
      return product ? { product, quantity: line.quantity } : null;
    })
    .filter((line): line is { product: NonNullable<ReturnType<typeof getProductById>>; quantity: number } => Boolean(line));
}

export function cartQuote(state: ShopState, sameDay = false, now = new Date()) {
  const coupon = state.couponCode ? couponByCode(state.couponCode) : null;
  const usage = coupon ? state.couponUsage[coupon.code] : null;
  return quote({
    lines: cartProducts(state),
    coupon,
    usage,
    customerId: state.userId,
    sameDay,
    now,
  });
}

function withLine(cart: CartLine[], productId: string, quantity: number): CartLine[] {
  const existing = cart.find((line) => line.productId === productId);
  if (!existing) return [...cart, { productId, quantity }];
  return cart.map((line) => (line.productId === productId ? { ...line, quantity } : line));
}

export function availableStock(state: ShopState, productId: string) {
  const product = getProductById(productId);
  if (!product) return 0;
  return Math.max(0, product.stock - (state.sold[productId] ?? 0));
}

export function addToCart(state: ShopState, productId: string, quantity: number) {
  const product = getProductById(productId);
  if (!product) return { state, ok: false, message: "That flower is no longer listed." };
  const current = state.cart.find((line) => line.productId === productId)?.quantity ?? 0;
  const next = current + quantity;
  const stock = availableStock(state, productId);
  if (quantity < 1) return { state, ok: false, message: "Choose at least one." };
  if (next > stock) {
    return { state, ok: false, message: stock === 0 ? `${product.name} is out of stock in this prototype.` : `Only ${stock} of ${product.name} are in the prototype stock.` };
  }
  return {
    state: { ...state, cart: withLine(state.cart, productId, next) },
    ok: true,
    message: `${product.name} added to the bag.`,
  };
}

export function setQuantity(state: ShopState, productId: string, quantity: number) {
  const product = getProductById(productId);
  if (!product) return state;
  if (quantity <= 0) return { ...state, cart: state.cart.filter((line) => line.productId !== productId) };
  const capped = Math.min(quantity, availableStock(state, productId));
  return { ...state, cart: withLine(state.cart, productId, capped) };
}

export function toggleWishlist(state: ShopState, productId: string) {
  const has = state.wishlist.includes(productId);
  return {
    ...state,
    wishlist: has ? state.wishlist.filter((id) => id !== productId) : [...state.wishlist, productId],
  };
}

export function consumeCoupon(state: ShopState, code: string | null) {
  if (!code) return state;
  const coupon = couponByCode(code);
  if (!coupon) return state;
  const usage = state.couponUsage[coupon.code] ?? { total: 0, byCustomer: {} };
  const byCustomer = { ...usage.byCustomer };
  if (state.userId) byCustomer[state.userId] = (byCustomer[state.userId] ?? 0) + 1;
  return {
    ...state,
    couponCode: null,
    couponUsage: { ...state.couponUsage, [coupon.code]: { total: usage.total + 1, byCustomer } },
  };
}

export function decrementStock(lines: { productId: string; quantity: number }[]) {
  return lines;
}

let orderSerial = 1020;

export function nextOrderId() {
  orderSerial += 1;
  return `FF-${orderSerial}`;
}

export type CheckoutInput = {
  customerName: string;
  email: string;
  phone: string;
  recipientName: string;
  recipientPhone: string;
  line1: string;
  city: string;
  pincode: string;
  deliveryDate: string;
  deliverySlot: string;
  instructions: string;
  giftMessage: string;
  now?: Date;
};

export function validateCheckout(state: ShopState, input: CheckoutInput) {
  const errors: Record<string, string> = {};
  if (input.customerName.trim().length < 2) errors.customerName = "Enter the sender's name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) errors.email = "Enter a valid email address.";
  if (!/^[6-9]\d{9}$/.test(input.phone)) errors.phone = "Enter a 10-digit mobile number.";
  if (input.recipientName.trim().length < 2) errors.recipientName = "Enter the recipient's name.";
  if (!/^[6-9]\d{9}$/.test(input.recipientPhone)) errors.recipientPhone = "Enter the recipient's 10-digit mobile number.";
  if (input.line1.trim().length < 5) errors.line1 = "Enter the delivery address.";
  if (input.city.trim().length < 2) errors.city = "Enter the city.";
  if (state.cart.length === 0) errors.cart = "Your bag is empty.";
  const lines = cartProducts(state);
  const sameDayProducts = lines.every((line) => line.product.sameDay);
  const check = deliveryCheck({
    pincode: input.pincode,
    date: input.deliveryDate,
    slotId: input.deliverySlot,
    sameDayProducts,
    now: input.now,
  });
  if (!input.deliveryDate) errors.deliveryDate = "Choose a delivery date.";
  if (!input.deliverySlot) errors.deliverySlot = "Choose a delivery slot.";
  if (!check.ok) errors.pincode = check.message;
  return { errors, check, sameDay: Boolean(check.ok && check.sameDay) };
}

export function buildOrder(state: ShopState, input: CheckoutInput, id: string): { order: Order; sameDay: boolean } | { error: string } {
  const { errors, check, sameDay } = validateCheckout(state, input);
  if (Object.keys(errors).length) return { error: Object.values(errors)[0] };
  const priced = cartQuote(state, sameDay, input.now);
  if (state.couponCode && priced.couponError) return { error: priced.couponError };
  const lines = cartProducts(state).map((line) => ({
    productId: line.product.id,
    name: line.product.name,
    slug: line.product.slug,
    image: line.product.images[0],
    unitPrice: line.product.price,
    quantity: line.quantity,
  }));
  const order: Order = {
    id,
    createdAt: (input.now ?? new Date()).toISOString(),
    userId: state.userId,
    customerName: input.customerName.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    recipientName: input.recipientName.trim(),
    recipientPhone: input.recipientPhone.trim(),
    line1: input.line1.trim(),
    city: input.city.trim(),
    pincode: input.pincode.trim(),
    area: check.area?.area ?? "",
    deliveryDate: input.deliveryDate,
    deliverySlot: input.deliverySlot,
    instructions: input.instructions.trim(),
    giftMessage: input.giftMessage.trim(),
    lines,
    subtotal: priced.subtotal,
    discount: priced.discount,
    deliveryFee: priced.deliveryFee,
    total: priced.total,
    couponCode: priced.couponCode,
    paymentStatus: "pending",
    fulfilmentStatus: "payment_pending",
    sameDay,
    deliveryConfirmation: sameDay ? "awaiting" : "not_required",
    simulated: true,
  };
  return { order, sameDay };
}

export function settlePayment(state: ShopState, orderId: string, outcome: "success" | "fail") {
  const order = state.orders.find((item) => item.id === orderId);
  if (!order || order.paymentStatus !== "pending") return state;
  if (outcome === "fail") {
    return {
      ...state,
      orders: state.orders.map((item) =>
        item.id === orderId ? { ...item, paymentStatus: "failed" as const, fulfilmentStatus: "payment_pending" as const } : item,
      ),
    };
  }
  const next = consumeCoupon(state, order.couponCode);
  const sold = { ...next.sold };
  for (const line of order.lines) sold[line.productId] = (sold[line.productId] ?? 0) + line.quantity;
  return {
    ...next,
    sold,
    cart: [],
    orders: next.orders.map((item) => {
      if (item.id !== orderId) return item;
      if (item.sameDay) {
        return { ...item, paymentStatus: "received" as const, deliveryConfirmation: "awaiting" as const, fulfilmentStatus: "payment_pending" as const };
      }
      return { ...item, paymentStatus: "received" as const, fulfilmentStatus: "confirmed" as const, deliveryConfirmation: "not_required" as const };
    }),
  };
}

export function setSameDayOutcome(
  state: ShopState,
  orderId: string,
  outcome: "confirmed" | "alternative_slot" | "unable",
  alternative?: { date: string; slot: string },
) {
  return {
    ...state,
    orders: state.orders.map((order) => {
      if (order.id !== orderId || !order.sameDay) return order;
      if (outcome === "confirmed") {
        return { ...order, deliveryConfirmation: "confirmed" as const, fulfilmentStatus: "confirmed" as const, alternativeDate: undefined, alternativeSlot: undefined };
      }
      if (outcome === "alternative_slot") {
        return {
          ...order,
          deliveryConfirmation: "alternative_slot" as const,
          fulfilmentStatus: "payment_pending" as const,
          alternativeDate: alternative?.date,
          alternativeSlot: alternative?.slot,
        };
      }
      return { ...order, deliveryConfirmation: "unable" as const, fulfilmentStatus: "cancelled" as const };
    }),
  };
}

export function acceptAlternative(state: ShopState, orderId: string) {
  return {
    ...state,
    orders: state.orders.map((order) => {
      if (order.id !== orderId || order.deliveryConfirmation !== "alternative_slot" || !order.alternativeDate || !order.alternativeSlot) return order;
      return {
        ...order,
        deliveryDate: order.alternativeDate,
        deliverySlot: order.alternativeSlot,
        deliveryConfirmation: "confirmed" as const,
        fulfilmentStatus: "confirmed" as const,
      };
    }),
  };
}

const FLOW = ["confirmed", "preparing", "ready_for_delivery", "out_for_delivery", "delivered"] as const;

export function advanceFulfilment(state: ShopState, orderId: string) {
  return {
    ...state,
    orders: state.orders.map((order) => {
      if (order.id !== orderId) return order;
      if (order.paymentStatus !== "received") return order;
      if (order.sameDay && order.deliveryConfirmation !== "confirmed") return order;
      const index = FLOW.indexOf(order.fulfilmentStatus as (typeof FLOW)[number]);
      if (index < 0 || index >= FLOW.length - 1) return order;
      return { ...order, fulfilmentStatus: FLOW[index + 1] };
    }),
  };
}

export function canReview(state: ShopState, order: Order, productId: string) {
  if (!state.userId || order.userId !== state.userId) return false;
  if (order.fulfilmentStatus !== "delivered" || order.paymentStatus !== "received") return false;
  if (!order.lines.some((line) => line.productId === productId)) return false;
  return !state.reviews.some((review) => review.orderId === order.id && review.productId === productId && review.userId === state.userId);
}

export function publicReviews(reviews: Review[], productId: string) {
  return reviews.filter((review) => review.productId === productId && review.status === "approved");
}
