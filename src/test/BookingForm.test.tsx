import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { BookingForm } from "@/components/site/BookingForm";
import { TIME_SLOTS } from "@/lib/booking";
import { createBooking } from "@/lib/booking.functions";

vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/booking.functions", () => ({ createBooking: vi.fn() }));

it("links booking errors to their controls and focuses the first error only on submit", () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <BookingForm />
    </QueryClientProvider>,
  );

  const submit = screen.getByRole("button", { name: "Reserve my clean" });
  const day = screen.getByLabelText<HTMLInputElement>("Day");
  const times = screen.getByRole("group", { name: "Arrival time" });
  const firstSlot = within(times).getByRole("button", { name: TIME_SLOTS[0] });

  fireEvent.click(submit);
  expect(day).toHaveFocus();
  expect(day).toHaveAccessibleDescription("Choose a date");
  expect(times).toHaveAccessibleDescription("Choose a time");
  for (const label of ["Full name", "Phone", "Email", "Address to be cleaned"]) {
    expect(screen.getByLabelText(label)).toHaveAccessibleDescription();
  }

  fireEvent.change(day, { target: { value: day.min } });
  expect(day).toHaveFocus();
  expect(day).not.toHaveAttribute("aria-describedby");

  fireEvent.click(submit);
  expect(firstSlot).toHaveFocus();
  fireEvent.click(firstSlot);
  expect(times).not.toHaveAttribute("aria-describedby");
  expect(createBooking).not.toHaveBeenCalled();
});
