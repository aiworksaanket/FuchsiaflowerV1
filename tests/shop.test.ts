import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { COUPONS, PRODUCTS, couponByCode } from "../lib/catalog";
import { availableDates, deliveryCheck, findPincode } from "../lib/delivery";
import { quote } from "../lib/pricing";
import { searchProducts } from "../lib/search";
import { buildOrder, settlePayment } from "../lib/shop";
import { seedState } from "../lib/seed";

const roses = PRODUCTS.find((product) => product.id === "rose-close")!;
const orchid = PRODUCTS.find((product) => product.id === "orchid-gift")!;
const lily = PRODUCTS.find((product) => product.id === "white-lilies")!;

describe("pricing", () => {
  it("applies a capped percent coupon to the eligible subtotal and not the delivery fee", () => {
    const result = quote({
      lines: [{ product: roses, quantity: 2 }],
      coupon: couponByCode("NOTE10"),
      now: new Date("2026-10-01T08:00:00.000Z"),
    });
    assert.equal(result.subtotal, 3398);
    assert.equal(result.discount, 300);
    assert.equal(result.deliveryFee, 0);
    assert.equal(result.total, 3098);
  });

  it("discounts only roses for ROSE200", () => {
    const result = quote({
      lines: [
        { product: roses, quantity: 1 },
        { product: lily, quantity: 1 },
      ],
      coupon: couponByCode("ROSE200"),
      now: new Date("2026-10-01T08:00:00.000Z"),
    });
    assert.equal(result.eligibleSubtotal, 1699);
    assert.equal(result.discount, 200);
    assert.equal(result.deliveryFee, 0);
    assert.equal(result.total, 3698);
  });

  it("rejects an expired coupon without a discount", () => {
    const result = quote({
      lines: [{ product: roses, quantity: 1 }],
      coupon: COUPONS.find((coupon) => coupon.code === "ENDED")!,
      now: new Date("2026-10-01T08:00:00.000Z"),
    });
    assert.equal(result.discount, 0);
    assert.match(result.couponError ?? "", /dates/);
  });

  it("does not consume a coupon when simulated payment fails", () => {
    const state = seedState();
    state.cart = [{ productId: "rose-close", quantity: 1 }];
    state.couponCode = "NOTE10";
    const before = state.couponUsage.NOTE10.total;
    const built = buildOrder(
      state,
      {
        customerName: "Asha Rao",
        email: "asha@example.com",
        phone: "9845012345",
        recipientName: "Dev Rao",
        recipientPhone: "9845098765",
        line1: "12 Residency Road",
        city: "Bengaluru",
        pincode: "560001",
        deliveryDate: "2026-10-03",
        deliverySlot: "morning",
        instructions: "",
        giftMessage: "Hello",
        now: new Date("2026-10-01T04:00:00.000Z"),
      },
      "FF-2001",
    );
    assert.ok(!("error" in built));
    if ("error" in built) return;
    const withOrder = { ...state, orders: [built.order, ...state.orders] };
    const failed = settlePayment(withOrder, "FF-2001", "fail");
    assert.equal(failed.couponUsage.NOTE10.total, before);
    assert.equal(failed.cart.length, 1);
    const paid = settlePayment(withOrder, "FF-2001", "success");
    assert.equal(paid.couponUsage.NOTE10.total, before + 1);
    assert.equal(paid.cart.length, 0);
  });
});

describe("search", () => {
  it("ranks lily products ahead of unrelated flowers", () => {
    const names = searchProducts("lilies").map((product) => product.name);
    assert.equal(names[0], "White Lilies");
    assert.ok(!names.slice(0, 1).includes("Phalaenopsis Gift"));
  });
});

describe("delivery", () => {
  it("hides today after the cutoff and blocks a Kolkata date", () => {
    const now = new Date("2026-10-01T15:30:00");
    const area = findPincode("560038")!;
    assert.ok(!availableDates(area, now, false).includes("2026-10-01"));
    const kolkata = deliveryCheck({
      pincode: "700001",
      date: availableDates(findPincode("700001")!, new Date("2026-10-01T09:00:00"), false)[0],
      sameDayProducts: true,
      now: new Date("2026-10-01T09:00:00"),
    });
    const blocked = deliveryCheck({
      pincode: "700001",
      date: "2026-10-03",
      slotId: "morning",
      sameDayProducts: false,
      now: new Date("2026-10-01T09:00:00"),
    });
    assert.equal(blocked.ok, false);
    assert.equal(kolkata.ok, true);
  });

  it("refuses an unknown pincode", () => {
    const result = deliveryCheck({ pincode: "999999", sameDayProducts: true, now: new Date("2026-10-01T09:00:00") });
    assert.equal(result.ok, false);
  });
});

void orchid;
