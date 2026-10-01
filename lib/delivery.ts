import { addDays, isoDate } from "./format";
import type { DeliverySlot, Pincode } from "./types";

/** Labeled development coverage. Not a claim of live city service. */
export const PINCODES: Pincode[] = [
  { code: "560001", area: "Ashok Nagar", city: "Bengaluru", sameDay: true },
  { code: "560038", area: "Indiranagar", city: "Bengaluru", sameDay: true },
  { code: "400001", area: "Fort", city: "Mumbai", sameDay: false },
  { code: "110001", area: "Connaught Place", city: "Delhi", sameDay: true },
  { code: "411001", area: "Pune Camp", city: "Pune", sameDay: false },
  { code: "600001", area: "George Town", city: "Chennai", sameDay: false },
  { code: "700001", area: "Dalhousie", city: "Kolkata", sameDay: false },
  { code: "500001", area: "Abids", city: "Hyderabad", sameDay: true },
];

export const SLOTS: DeliverySlot[] = [
  { id: "morning", label: "9:00–12:00", startHour: 9 },
  { id: "afternoon", label: "12:00–15:00", startHour: 12 },
  { id: "evening", label: "15:00–18:00", startHour: 15 },
  { id: "late", label: "18:00–21:00", startHour: 18 },
];

export const SAME_DAY_CUTOFF_HOUR = 14;

export function findPincode(code: string) {
  return PINCODES.find((entry) => entry.code === code.trim()) ?? null;
}

export function unavailableDates(pincode: Pincode, now: Date) {
  if (pincode.code === "700001") return [isoDate(addDays(now, 2))];
  return [];
}

export function availableDates(pincode: Pincode, now: Date, requireSameDay: boolean) {
  const blocked = new Set(unavailableDates(pincode, now));
  const dates: string[] = [];
  for (let offset = 0; offset < 7; offset += 1) {
    const iso = isoDate(addDays(now, offset));
    if (blocked.has(iso)) continue;
    if (offset === 0) {
      if (!pincode.sameDay || now.getHours() >= SAME_DAY_CUTOFF_HOUR) continue;
    }
    if (requireSameDay && offset !== 0) continue;
    dates.push(iso);
  }
  return dates;
}

export function openSlots(date: string, now: Date) {
  const today = isoDate(now);
  return SLOTS.filter((slot) => date !== today || now.getHours() < slot.startHour);
}

export function deliveryCheck(input: {
  pincode: string;
  date?: string;
  slotId?: string;
  sameDayProducts: boolean;
  now?: Date;
}) {
  const now = input.now ?? new Date();
  const area = findPincode(input.pincode);
  if (!/^\d{6}$/.test(input.pincode.trim())) {
    return { ok: false, message: "Enter a 6-digit pincode." };
  }
  if (!area) {
    return {
      ok: false,
      message: "This prototype does not serve that pincode. Try 560038 or 110001.",
    };
  }
  if (!input.date) {
    return {
      ok: true,
      area,
      message: `${area.area}, ${area.city} is in the development list.`,
      dates: availableDates(area, now, false),
      slots: [] as DeliverySlot[],
    };
  }
  const dates = availableDates(area, now, false);
  if (!dates.includes(input.date)) {
    return {
      ok: false,
      area,
      message: "That date is not open for this pincode in the prototype.",
      dates,
      slots: [] as DeliverySlot[],
    };
  }
  const today = isoDate(now);
  const sameDay = input.date === today;
  if (sameDay && !input.sameDayProducts) {
    return {
      ok: false,
      area,
      message: "Same-day is only open when every flower in the order is marked same-day.",
      dates,
      slots: openSlots(input.date, now),
    };
  }
  const slots = openSlots(input.date, now);
  if (input.slotId && !slots.some((slot) => slot.id === input.slotId)) {
    return {
      ok: false,
      area,
      message: "That slot is closed.",
      dates,
      slots,
    };
  }
  return {
    ok: true,
    area,
    sameDay,
    message: sameDay
      ? `${area.area} can take a same-day slot before 2:00 PM in this prototype.`
      : `${area.area}, ${area.city} can take ${input.date}.`,
    dates,
    slots,
  };
}
