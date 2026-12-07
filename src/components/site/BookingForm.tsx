import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Building2, CalendarCheck, Home } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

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
  "h-12 rounded-none border-0 border-b border-input bg-transparent px-0 text-base shadow-none focus-visible:border-gold focus-visible:ring-0";

const choiceClass =
  "cursor-pointer border px-4 py-3 text-sm tracking-wide transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring";

const selectedChoice = "border-gold bg-gold/10 text-gold";
const idleChoice =
  "border-input text-muted-foreground hover:border-foreground/40 hover:text-foreground";

function formatDate(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y ?? 0, (m ?? 1) - 1, d ?? 1).toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export function BookingForm() {
  const [service, setService] = useState<string>(SERVICES[0]);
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
    setMinDate(earliestBookingDate(new Date()));
  }, []);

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

  const onSubmit = (e: FormEvent) => {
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
    if (!parsed.success || Object.keys(next).length > 0) return;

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
        <span className="flex size-14 items-center justify-center rounded-full bg-gradient-gold text-primary-foreground shadow-gold">
          <CalendarCheck className="size-6" />
        </span>
        <h3 className="font-display text-4xl">Your clean is reserved.</h3>
        <p className="max-w-md text-muted-foreground">
          {confirmed.service} on {formatDate(confirmed.date)} at {confirmed.timeSlot}. We'll be in
          touch at {confirmed.email} to confirm the details.
        </p>
        <Button
          variant="ghostLuxe"
          size="pill"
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
        <legend className="eyebrow mb-3">01 — The space</legend>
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
        <Label htmlFor="service" className="eyebrow">
          02 — The service
        </Label>
        <select
          id="service"
          value={service}
          onChange={(e) => setService(e.target.value)}
          className={cn(
            fieldClass,
            "w-full cursor-pointer outline-hidden focus-visible:border-gold",
          )}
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
          <Label htmlFor="date" className="eyebrow">
            03 — The day
          </Label>
          <Input
            id="date"
            type="date"
            min={minDate}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              clearError("date");
            }}
            aria-invalid={Boolean(errors.date)}
            className={cn(fieldClass, "scheme-dark")}
          />
          {errors.date && <p className="text-sm text-destructive">{errors.date}</p>}
        </div>

        <fieldset className="grid gap-3">
          <legend className="eyebrow mb-3">04 — The time</legend>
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
          {errors.timeSlot && <p className="text-sm text-destructive">{errors.timeSlot}</p>}
        </fieldset>
      </div>

      <div className="grid gap-6">
        <p className="eyebrow">05 — Your details</p>
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="grid gap-1">
            <Label htmlFor="fullName" className="text-xs text-muted-foreground">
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
              className={fieldClass}
            />
            {errors.fullName && <p className="text-sm text-destructive">{errors.fullName}</p>}
          </div>
          <div className="grid gap-1">
            <Label htmlFor="phone" className="text-xs text-muted-foreground">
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
              className={fieldClass}
            />
            {errors.phone && <p className="text-sm text-destructive">{errors.phone}</p>}
          </div>
        </div>
        <div className="grid gap-1">
          <Label htmlFor="email" className="text-xs text-muted-foreground">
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
            className={fieldClass}
          />
          {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
        </div>
        <div className="grid gap-1">
          <Label htmlFor="address" className="text-xs text-muted-foreground">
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
            className={fieldClass}
          />
          {errors.address && <p className="text-sm text-destructive">{errors.address}</p>}
        </div>
        <div className="grid gap-1">
          <Label htmlFor="notes" className="text-xs text-muted-foreground">
            Anything we should know? (optional)
          </Label>
          <Textarea
            id="notes"
            rows={3}
            maxLength={1000}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="resize-none rounded-none border-0 border-b border-input bg-transparent px-0 text-base shadow-none focus-visible:border-gold focus-visible:ring-0"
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
        variant="luxe"
        size="xl"
        disabled={mutation.isPending}
        className="w-full sm:w-fit"
      >
        {mutation.isPending ? "Reserving…" : "Reserve my clean"}
      </Button>
    </form>
  );
}
