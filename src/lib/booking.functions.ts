import { createServerFn } from "@tanstack/react-start";

import { bookingSchema } from "./booking";
import { insertBooking } from "./booking.server";

export const createBooking = createServerFn({ method: "POST" })
  .inputValidator((data) => bookingSchema.parse(data))
  .handler(async ({ data }) => insertBooking(data));
