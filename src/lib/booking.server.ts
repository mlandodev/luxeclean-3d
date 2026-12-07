import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import type { BookingInput } from "./booking";

/** Saves a visitor's booking. Visitors may only add bookings, never read them. */
export async function insertBooking(input: BookingInput): Promise<{ ok: boolean }> {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const supabase = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    // Opaque sb_ keys aren't JWTs; send only apikey, not the default Authorization bearer.
    global: {
      fetch: (request, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(request, { ...init, headers });
      },
    },
  });

  const { error } = await supabase.from("bookings").insert({
    service: input.service,
    property_type: input.propertyType,
    booking_date: input.date,
    time_slot: input.timeSlot,
    full_name: input.fullName,
    email: input.email,
    phone: input.phone,
    address: input.address,
    notes: input.notes ? input.notes : null,
  });

  if (error) {
    console.error("Booking insert failed", error.message);
    return { ok: false };
  }
  return { ok: true };
}
