export type FlowerType =
  | "roses"
  | "lilies"
  | "orchids"
  | "gerberas"
  | "tulips"
  | "mixed"
  | "seasonal";

export type Arrangement = "hand-tied" | "vase" | "basket" | "premium-gift";

export type OccasionSlug =
  | "birthday"
  | "anniversary"
  | "love"
  | "congratulations"
  | "thank-you"
  | "get-well"
  | "sympathy";

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  flowerTypes: FlowerType[];
  occasions: OccasionSlug[];
  arrangement: Arrangement;
  sameDay: boolean;
  bestSeller: boolean;
  isNew: boolean;
  stock: number;
  images: string[];
  contents: string[];
  details: string[];
  care: string[];
  audience: string[];
};

export type CouponScope = "store" | "flowerType" | "product";

export type Coupon = {
  code: string;
  label: string;
  type: "percent" | "fixed";
  amount: number;
  minEligibleSubtotal: number;
  maxDiscount?: number;
  startsOn: string;
  endsOn: string;
  usageLimit: number;
  onePerCustomer?: boolean;
  scope: CouponScope;
  flowerTypes?: FlowerType[];
  productIds?: string[];
};

export type CouponUsage = {
  total: number;
  byCustomer: Record<string, number>;
};

export type CartLine = {
  productId: string;
  quantity: number;
};

export type QuoteLine = {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  eligible: boolean;
};

export type Quote = {
  lines: QuoteLine[];
  subtotal: number;
  eligibleSubtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  couponCode: string | null;
  couponError: string | null;
};

export type Pincode = {
  code: string;
  area: string;
  city: string;
  sameDay: boolean;
};

export type DeliverySlot = {
  id: string;
  label: string;
  startHour: number;
};

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
};

export type Address = {
  id: string;
  userId: string;
  label: string;
  line1: string;
  city: string;
  pincode: string;
  recipientName: string;
  recipientPhone: string;
};

export type PaymentStatus =
  | "pending"
  | "received"
  | "failed"
  | "refund_initiated"
  | "refunded";

export type FulfilmentStatus =
  | "payment_pending"
  | "confirmed"
  | "preparing"
  | "ready_for_delivery"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type DeliveryConfirmation =
  | "not_required"
  | "awaiting"
  | "confirmed"
  | "alternative_slot"
  | "unable";

export type OrderLine = {
  productId: string;
  name: string;
  slug: string;
  image: string;
  unitPrice: number;
  quantity: number;
};

export type Order = {
  id: string;
  createdAt: string;
  userId: string | null;
  customerName: string;
  email: string;
  phone: string;
  recipientName: string;
  recipientPhone: string;
  line1: string;
  city: string;
  pincode: string;
  area: string;
  deliveryDate: string;
  deliverySlot: string;
  instructions: string;
  giftMessage: string;
  lines: OrderLine[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  couponCode: string | null;
  paymentStatus: PaymentStatus;
  fulfilmentStatus: FulfilmentStatus;
  sameDay: boolean;
  deliveryConfirmation: DeliveryConfirmation;
  alternativeDate?: string;
  alternativeSlot?: string;
  simulated: true;
};

export type ReviewStatus = "pending" | "approved" | "rejected";

export type Review = {
  id: string;
  productId: string;
  orderId: string;
  userId: string;
  author: string;
  rating: number;
  text: string;
  photoDataUrl?: string;
  status: ReviewStatus;
  createdAt: string;
};

export type ShopState = {
  pincode: string;
  cart: CartLine[];
  wishlist: string[];
  couponCode: string | null;
  couponUsage: Record<string, CouponUsage>;
  userId: string | null;
  users: User[];
  addresses: Address[];
  orders: Order[];
  reviews: Review[];
  sold: Record<string, number>;
};
