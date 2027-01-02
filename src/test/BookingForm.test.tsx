import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { BookingForm } from "@/components/site/BookingForm";
import { SERVICES, TIME_SLOTS } from "@/lib/booking";
import { createBooking } from "@/lib/booking.functions";
import { Route } from "@/routes/index";

vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/booking.functions", () => ({ createBooking: vi.fn() }));

it("links booking errors to their controls and focuses the first error only on submit", () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <BookingForm service={SERVICES[0]} onServiceChange={vi.fn()} />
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

it("carries each service choice into the booking form without resetting other fields", () => {
  const Homepage = Route.options.component;
  if (!Homepage) throw new Error("Missing homepage component");
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Homepage />
    </QueryClientProvider>,
  );

  const service = screen.getByRole("combobox", { name: "Service" });
  const name = screen.getByLabelText("Full name");
  fireEvent.change(name, { target: { value: "Test Visitor" } });
  expect(service).toHaveValue(SERVICES[0]);

  fireEvent.change(service, { target: { value: SERVICES[1] } });
  expect(service).toHaveValue(SERVICES[1]);

  for (const option of SERVICES) {
    const link = screen.getByRole("link", { name: `Book ${option}` });
    expect(link).toHaveAttribute("href", "#book");
    fireEvent.click(link);
    expect(service).toHaveValue(option);
    expect(name).toHaveValue("Test Visitor");
  }

  expect(createBooking).not.toHaveBeenCalled();
});

it("moves focus to the confirmation and then to the next booking day", async () => {
  vi.mocked(createBooking).mockResolvedValueOnce({ ok: true });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <BookingForm service={SERVICES[0]} onServiceChange={vi.fn()} />
    </QueryClientProvider>,
  );

  const day = screen.getByLabelText<HTMLInputElement>("Day");
  expect(day).not.toHaveFocus();
  fireEvent.change(day, { target: { value: day.min } });
  fireEvent.click(screen.getByRole("button", { name: TIME_SLOTS[0] }));
  for (const [label, value] of [
    ["Full name", "Test Visitor"],
    ["Phone", "0123456789"],
    ["Email", "visitor@example.com"],
    ["Address to be cleaned", "123 Test Street"],
  ] as const) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }

  const submit = screen.getByRole("button", { name: "Reserve my clean" });
  submit.focus();
  fireEvent.click(submit);
  expect(await screen.findByRole("heading", { name: "Your clean is reserved." })).toHaveFocus();

  const another = screen.getByRole("button", { name: "Book another" });
  another.focus();
  fireEvent.click(another);
  expect(screen.getByLabelText("Day")).toHaveFocus();
  expect(screen.getByLabelText("Day")).toHaveValue("");
});

it("refreshes the first bookable day at local midnight and when returning to the tab", () => {
  vi.useFakeTimers();
  try {
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59, 59));
    const { unmount } = render(
      <QueryClientProvider client={new QueryClient()}>
        <BookingForm service={SERVICES[0]} onServiceChange={vi.fn()} />
      </QueryClientProvider>,
    );

    const day = screen.getByLabelText<HTMLInputElement>("Day");
    expect(day.min).toBe("2027-01-01");
    fireEvent.change(day, { target: { value: "2027-01-06" } });

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(day.min).toBe("2027-01-02");

    // Simulate a sleeping browser that missed two midnight timers.
    vi.setSystemTime(new Date(2027, 0, 3, 9));
    fireEvent.focus(window);
    expect(day.min).toBe("2027-01-04");
    expect(day).toHaveValue("2027-01-06");
    unmount();
  } finally {
    vi.useRealTimers();
  }
});
