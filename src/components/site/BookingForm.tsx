import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Building2, CalendarCheck, Home } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  bookingSchema,
  earliestBookingDate,
  isBookableDate,
  SERVICES,
  TIME_SLOTS,
  type BookingInput,
} from "@/lib/booking";
import { createBooking } from "@/lib/booking.functions";
import { cn } from "@/lib/utils";

type Errors = Partial<Record<keyof BookingInput | "form", string>>;

const fieldClass =
  "h-11 rounded-md border border-input bg-card px-3 text-base shadow-none focus-visible:ring-2 focus-visible:ring-ring md:text-base";

const choiceClass =
  "cursor-pointer rounded-md border px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

const selectedChoice = "border-foreground bg-foreground text-background";
const idleChoice = "border-input bg-card text-foreground hover:bg-secondary";

function formatDate(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y ?? 0, (m ?? 1) - 1, d ?? 1).toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

type BookingFormProps = {
  service: string;
  onServiceChange: (service: string) => void;
};

export function BookingForm({ service, onServiceChange }: BookingFormProps) {
  const [propertyType, setPropertyType] = useState<"home" | "business">("home");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [confirmed, setConfirmed] = useState<BookingInput | null>(null);
  // Set after mount: the visitor's own "tomorrow", which the server cannot know.
  const [minDate, setMinDate] = useState("");

  useEffect(() => {
    let timer: number;
    const refresh = () => {
      const now = new Date();
      setMinDate(earliestBookingDate(now));

      // Schedule by local midnight because daylight saving can change the length of a day.
      const midnight = new Date(now).setHours(24, 0, 0, 0);
      window.clearTimeout(timer);
      timer = window.setTimeout(refresh, midnight - now.getTime());
    };

    refresh();
    window.addEventListener("focus", refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  const confirmationHeading = useRef<HTMLHeadingElement>(null);
  const dayInput = useRef<HTMLInputElement>(null);
  const wasConfirmed = useRef(false);

  useEffect(() => {
    if (confirmed) confirmationHeading.current?.focus();
    else if (wasConfirmed.current) dayInput.current?.focus();
    wasConfirmed.current = Boolean(confirmed);
  }, [confirmed]);

  // Wait for the error descriptions to render. Editing a field should never move focus.
  const invalidSubmission = useRef<HTMLFormElement | null>(null);
  useEffect(() => {
    invalidSubmission.current
      ?.querySelector<HTMLElement>(
        'input[aria-invalid="true"], fieldset[aria-invalid="true"] button',
      )
      ?.focus();
    invalidSubmission.current = null;
  }, [errors]);

  const clearError = (key: keyof BookingInput) =>
    setErrors((prev) => {
      if (!prev[key] && !prev.form) return prev;
      const { [key]: _removed, form: _form, ...rest } = prev;
      return rest;
    });

  const book = useServerFn(createBooking);
  const mutation = useMutation({
    mutationFn: (input: BookingInput) => book({ data: input }),
  });

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = bookingSchema.safeParse({
      service,
      propertyType,
      date,
      timeSlot,
      fullName,
      email,
      phone,
      address,
      ...(notes.trim() ? { notes } : {}),
    });

    const next: Errors = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof BookingInput | undefined;
        if (key && !next[key]) next[key] = issue.message;
      }
    }
    if (!next.date && !isBookableDate(date, new Date())) {
      next.date = "Choose a day from tomorrow onward";
    }
    setErrors(next);
    if (!parsed.success || Object.keys(next).length > 0) {
      invalidSubmission.current = e.currentTarget;
      return;
    }

    mutation.mutate(parsed.data, {
      onSuccess: (result) => {
        if (result.ok) setConfirmed(parsed.data);
        else setErrors({ form: "We couldn't save your booking. Please try again." });
      },
      onError: () => setErrors({ form: "We couldn't save your booking. Please try again." }),
    });
  };

  if (confirmed) {
    return (
      <div role="status" className="flex flex-col items-start gap-6 py-6">
        <span className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <CalendarCheck className="size-6" />
        </span>
        <h3 ref={confirmationHeading} tabIndex={-1} className="text-3xl font-bold">
          Your clean is reserved.
        </h3>
        <p className="max-w-md text-muted-foreground">
          {confirmed.service} on {formatDate(confirmed.date)} at {confirmed.timeSlot}. We'll be in
          touch at {confirmed.email} to confirm the details.
        </p>
        <Button
          variant="quiet"
          size="lg"
          onClick={() => {
            setConfirmed(null);
            setDate("");
            setTimeSlot("");
            setNotes("");
          }}
        >
          Book another
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-9">
      <fieldset className="grid gap-3">
        <legend className="mb-2 text-sm font-semibold">Where are we cleaning?</legend>
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              { value: "home", label: "A home", icon: Home },
              { value: "business", label: "A business", icon: Building2 },
            ] as const
          ).map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={propertyType === value}
              onClick={() => setPropertyType(value)}
              className={cn(
                choiceClass,
                "flex items-center justify-center gap-2",
                propertyType === value ? selectedChoice : idleChoice,
              )}
            >
              <Icon className="size-4" />
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-3">
        <Label htmlFor="service" className="text-sm font-semibold">
          Service
        </Label>
        <select
          id="service"
          value={service}
          onChange={(e) => onServiceChange(e.target.value)}
          className={cn(fieldClass, "w-full cursor-pointer outline-hidden")}
        >
          {SERVICES.map((s) => (
            <option key={s} value={s} className="bg-card text-foreground">
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-6">
        <div className="grid gap-3">
          <Label htmlFor="date" className="text-sm font-semibold">
            Day
          </Label>
          <Input
            ref={dayInput}
            id="date"
            type="date"
            min={minDate}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              clearError("date");
            }}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={errors.date ? "date-error" : undefined}
            className={fieldClass}
          />
          {errors.date && (
            <p id="date-error" className="text-sm text-destructive">
              {errors.date}
            </p>
          )}
        </div>

        <fieldset
          aria-invalid={Boolean(errors.timeSlot)}
          aria-describedby={errors.timeSlot ? "timeSlot-error" : undefined}
          className="grid gap-3"
        >
          <legend className="mb-2 text-sm font-semibold">Arrival time</legend>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {TIME_SLOTS.map((slot) => (
              <button
                key={slot}
                type="button"
                aria-pressed={timeSlot === slot}
                onClick={() => {
                  setTimeSlot(slot);
                  clearError("timeSlot");
                }}
                className={cn(choiceClass, timeSlot === slot ? selectedChoice : idleChoice)}
              >
                {slot}
              </button>
            ))}
          </div>
          {errors.timeSlot && (
            <p id="timeSlot-error" className="text-sm text-destructive">
              {errors.timeSlot}
            </p>
          )}
        </fieldset>
      </div>

      <div className="grid gap-6">
        <p className="text-sm font-semibold">Your details</p>
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="grid gap-1">
            <Label htmlFor="fullName" className="text-sm font-medium">
              Full name
            </Label>
            <Input
              id="fullName"
              autoComplete="name"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                clearError("fullName");
              }}
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? "fullName-error" : undefined}
              className={fieldClass}
            />
            {errors.fullName && (
              <p id="fullName-error" className="text-sm text-destructive">
                {errors.fullName}
              </p>
            )}
          </div>
          <div className="grid gap-1">
            <Label htmlFor="phone" className="text-sm font-medium">
              Phone
            </Label>
            <Input
              id="phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                clearError("phone");
              }}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "phone-error" : undefined}
              className={fieldClass}
            />
            {errors.phone && (
              <p id="phone-error" className="text-sm text-destructive">
                {errors.phone}
              </p>
            )}
          </div>
        </div>
        <div className="grid gap-1">
          <Label htmlFor="email" className="text-sm font-medium">
            Email
          </Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearError("email");
            }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            className={fieldClass}
          />
          {errors.email && (
            <p id="email-error" className="text-sm text-destructive">
              {errors.email}
            </p>
          )}
        </div>
        <div className="grid gap-1">
          <Label htmlFor="address" className="text-sm font-medium">
            Address to be cleaned
          </Label>
          <Input
            id="address"
            autoComplete="street-address"
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              clearError("address");
            }}
            aria-invalid={Boolean(errors.address)}
            aria-describedby={errors.address ? "address-error" : undefined}
            className={fieldClass}
          />
          {errors.address && (
            <p id="address-error" className="text-sm text-destructive">
              {errors.address}
            </p>
          )}
        </div>
        <div className="grid gap-1">
          <Label htmlFor="notes" className="text-sm font-medium">
            Anything we should know? (optional)
          </Label>
          <Textarea
            id="notes"
            rows={3}
            maxLength={1000}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="resize-none rounded-md border border-input bg-card px-3 py-2 text-base shadow-none focus-visible:ring-2 focus-visible:ring-ring md:text-base"
          />
        </div>
      </div>

      {errors.form && (
        <p role="alert" className="text-sm text-destructive">
          {errors.form}
        </p>
      )}

      <Button
        type="submit"
        variant="default"
        size="xl"
        disabled={mutation.isPending}
        className="w-full sm:w-fit"
      >
        {mutation.isPending ? "Reserving…" : "Reserve my clean"}
      </Button>
    </form>
  );
}
