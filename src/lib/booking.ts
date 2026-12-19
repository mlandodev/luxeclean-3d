import { z } from "zod";

// Shared by the booking form and the server: the choices a visitor can make and the rules a booking must meet.

export const SERVICES = [
  "Signature Home Clean",
  "Deep Restoration Clean",
  "Executive Office Care",
  "After-Build Reveal",
  "Move-In & Move-Out",
  "Fine Surfaces & Upholstery",
] as const;

export const TIME_SLOTS = ["08:00", "10:00", "12:00", "14:00", "16:00"] as const;

export const PROPERTY_TYPES = ["home", "business"] as const;

/** Local calendar date as YYYY-MM-DD. */
export function toDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** The first day a visitor can book: the day after today. */
export function earliestBookingDate(today: Date): string {
  const next = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  return toDateString(next);
}

const calendarDate = z.iso.date("Choose a date");

/** A visitor can book any day from tomorrow onward, never today or the past. */
export function isBookableDate(date: string, today: Date): boolean {
  return calendarDate.safeParse(date).success && date >= earliestBookingDate(today);
}

export const bookingSchema = z.object({
  service: z.enum(SERVICES, { message: "Choose a service" }),
  propertyType: z.enum(PROPERTY_TYPES),
  date: calendarDate,
  timeSlot: z.enum(TIME_SLOTS, { message: "Choose a time" }),
  fullName: z.string().trim().min(2, "Enter your name").max(120),
  email: z.string().trim().email("Enter a valid email").max(200),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s()-]{5,39}$/, "Enter a valid phone number")
    .refine((phone) => phone.replace(/\D/g, "").length >= 6, "Enter at least 6 digits"),
  address: z.string().trim().min(5, "Enter the address to be cleaned").max(300),
  notes: z.string().trim().max(1000).optional(),
});

export type BookingInput = z.infer<typeof bookingSchema>;
