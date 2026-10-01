import type { Coupon, CouponUsage, Product, Quote } from "./types";

/** Development delivery rule, recorded for approval before any live fee is set. */
export const STANDARD_FEE = 79;
export const SAME_DAY_SURCHARGE = 49;
export const FREE_DELIVERY_AT = 2499;

export function deliveryFee(subtotalBeforeCoupon: number, sameDay: boolean) {
  const base = subtotalBeforeCoupon >= FREE_DELIVERY_AT ? 0 : STANDARD_FEE;
  return base + (sameDay ? SAME_DAY_SURCHARGE : 0);
}

export function productEligible(product: Product, coupon: Coupon) {
  if (coupon.scope === "store") return true;
  if (coupon.scope === "flowerType") {
    return product.flowerTypes.some((type) => coupon.flowerTypes?.includes(type));
  }
  return coupon.productIds?.includes(product.id) ?? false;
}

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function quote(input: {
  lines: { product: Product; quantity: number }[];
  coupon: Coupon | null;
  usage?: CouponUsage | null;
  customerId?: string | null;
  sameDay?: boolean;
  now?: Date;
}): Quote {
  const now = input.now ?? new Date();
  const lines = input.lines.filter((line) => line.quantity > 0);
  const coupon = input.coupon;
  const priced = lines.map((line) => {
    const eligible = coupon ? productEligible(line.product, coupon) : false;
    return {
      productId: line.product.id,
      name: line.product.name,
      quantity: line.quantity,
      unitPrice: line.product.price,
      lineTotal: line.product.price * line.quantity,
      eligible,
    };
  });
  const subtotal = priced.reduce((sum, line) => sum + line.lineTotal, 0);
  const eligibleSubtotal = coupon
    ? priced.filter((line) => line.eligible).reduce((sum, line) => sum + line.lineTotal, 0)
    : 0;

  let discount = 0;
  let couponError: string | null = null;
  let applied = false;

  if (coupon) {
    const today = dayKey(now);
    const usage = input.usage ?? { total: 0, byCustomer: {} };
    const customerUses = input.customerId ? (usage.byCustomer[input.customerId] ?? 0) : 0;
    if (today < coupon.startsOn || today > coupon.endsOn) {
      couponError = "This coupon is outside its dates.";
    } else if (usage.total >= coupon.usageLimit) {
      couponError = "This coupon has reached its usage limit.";
    } else if (coupon.onePerCustomer && customerUses >= 1) {
      couponError = "This coupon has already been used on your account.";
    } else if (eligibleSubtotal <= 0) {
      couponError = "This coupon does not apply to the flowers in this order.";
    } else if (eligibleSubtotal < coupon.minEligibleSubtotal) {
      couponError = `Add eligible flowers worth ₹${coupon.minEligibleSubtotal - eligibleSubtotal} more to use this coupon.`;
    } else {
      discount =
        coupon.type === "percent"
          ? Math.round((eligibleSubtotal * coupon.amount) / 100)
          : coupon.amount;
      if (coupon.maxDiscount != null) discount = Math.min(discount, coupon.maxDiscount);
      discount = Math.min(discount, eligibleSubtotal);
      applied = discount > 0;
      if (!applied) couponError = "This coupon does not reduce the order.";
    }
  }

  const fee = deliveryFee(subtotal, Boolean(input.sameDay));
  return {
    lines: priced,
    subtotal,
    eligibleSubtotal,
    discount: applied ? discount : 0,
    deliveryFee: fee,
    total: subtotal - (applied ? discount : 0) + fee,
    couponCode: applied && coupon ? coupon.code : null,
    couponError,
  };
}
