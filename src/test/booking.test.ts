import { describe, expect, it } from "vitest";

import { bookingSchema, earliestBookingDate, isBookableDate } from "@/lib/booking";

const today = new Date(2026, 11, 7); // 7 December 2026

const valid = {
  service: "Signature Home Clean",
  propertyType: "home",
  date: "2026-12-08",
  timeSlot: "10:00",
  fullName: "Thandi Mokoena",
  email: "thandi@example.com",
  phone: "+27 82 555 0100",
  address: "12 Oak Avenue, Sandton",
};

describe("booking dates", () => {
  it("opens bookings from tomorrow", () => {
    expect(earliestBookingDate(today)).toBe("2026-12-08");
    expect(isBookableDate("2026-12-08", today)).toBe(true);
  });

  it("refuses today and past days", () => {
    expect(isBookableDate("2026-12-07", today)).toBe(false);
    expect(isBookableDate("2026-11-30", today)).toBe(false);
  });

  it("rolls over the end of the year", () => {
    expect(earliestBookingDate(new Date(2026, 11, 31))).toBe("2027-01-01");
  });

  it.each(["2027-02-29", "2027-04-31", "2027-13-01"])("rejects the invalid date %s", (date) => {
    expect(isBookableDate(date, today)).toBe(false);
    expect(bookingSchema.safeParse({ ...valid, date }).success).toBe(false);
  });

  it("accepts leap day in a leap year", () => {
    const date = "2028-02-29";
    expect(isBookableDate(date, today)).toBe(true);
    expect(bookingSchema.safeParse({ ...valid, date }).success).toBe(true);
  });
});

describe("booking details", () => {
  it("accepts a complete booking", () => {
    expect(bookingSchema.safeParse(valid).success).toBe(true);
  });

  it("refuses a service or time that is not offered", () => {
    expect(bookingSchema.safeParse({ ...valid, service: "Car wash" }).success).toBe(false);
    expect(bookingSchema.safeParse({ ...valid, timeSlot: "23:00" }).success).toBe(false);
  });

  it.each(["+-----", "0 (1) --", "+12 345"])("rejects a phone with too few digits: %s", (phone) => {
    const result = bookingSchema.safeParse({ ...valid, phone });
    expect(result.error?.issues[0]?.path).toEqual(["phone"]);
  });

  it.each(["123456", "082 555 0100", "+27 (82) 555-0100"])(
    "keeps phone formatting: %s",
    (phone) => {
      expect(bookingSchema.parse({ ...valid, phone }).phone).toBe(phone);
    },
  );

  it("refuses a booking without a way to reach the visitor", () => {
    expect(bookingSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
    expect(bookingSchema.safeParse({ ...valid, phone: "" }).success).toBe(false);
  });
});
