import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useEffect, useState, type ComponentProps } from "react";

import cleaningDetail from "@/assets/cleaning-detail.jpg";
import homeMorning from "@/assets/home-morning.jpg";
import officeDaylight from "@/assets/office-daylight.jpg";
import { BookingForm } from "@/components/site/BookingForm";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";
import { SERVICES, type BookingInput } from "@/lib/booking";
import { cn } from "@/lib/utils";

const DESCRIPTION =
  "Lustre & Co. cleans homes and workplaces to a consistently high standard. Choose your service, day and time, and book online in about a minute.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lustre & Co. — Cleaning for Homes and Workplaces" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Lustre & Co. — Cleaning for Homes and Workplaces" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const services = [
  {
    name: "Signature Home Clean",
    text: "A regular, room-by-room clean that keeps your home in order week after week.",
  },
  {
    name: "Deep Restoration Clean",
    text: "A thorough top-to-bottom clean, including the edges and corners that usually get missed.",
  },
  {
    name: "Executive Office Care",
    text: "After-hours cleaning for offices, studios and shops, so the space is ready before your team arrives.",
  },
  {
    name: "After-Build Reveal",
    text: "Dust, residue and builders' marks removed once the work is finished.",
  },
  {
    name: "Move-In & Move-Out",
    text: "A complete clean of an empty property, ready for handover or for your first night.",
  },
  {
    name: "Fine Surfaces & Upholstery",
    text: "Careful treatment for stone, timber, glass and fabric, using products suited to each.",
  },
] satisfies { name: BookingInput["service"]; text: string }[];

const standards = [
  [
    "The details get done",
    "Skirtings, switches, taps and glass — the things you notice when they're missed.",
  ],
  [
    "The right product for the surface",
    "Stone, timber and fabric are each cleaned with what suits them.",
  ],
  ["A team you recognise", "The same people wherever possible, working around your day."],
];

const steps = [
  {
    title: "Book online",
    text: "Pick your service, a day and an arrival time. It takes about a minute.",
  },
  {
    title: "We confirm with you",
    text: "We get in touch to check the details and anything particular about your space.",
  },
  {
    title: "We clean",
    text: "Your team arrives at the agreed time, does the work properly and locks up after.",
  },
];

function Header() {
  // The bar sits clear over the cover photo and turns solid once the page scrolls.
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300",
        solid
          ? "border-border bg-background text-foreground"
          : "border-transparent bg-transparent text-on-image",
      )}
    >
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 sm:px-8 md:flex md:justify-between">
        <a href="#top" className="min-w-0 truncate text-lg font-extrabold tracking-tight">
          Lustre &amp; Co.
        </a>
        <nav aria-label="Main" className="hidden items-center gap-8 text-sm font-medium md:flex">
          <a href="#services" className="opacity-80 transition-opacity hover:opacity-100">
            Services
          </a>
          <a href="#standard" className="opacity-80 transition-opacity hover:opacity-100">
            Our standard
          </a>
          <a href="#process" className="opacity-80 transition-opacity hover:opacity-100">
            How it works
          </a>
        </nav>
        <Button asChild variant={solid ? "default" : "onImage"} className="shrink-0 font-semibold">
          <a href="#book">Book a cleaning</a>
        </Button>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section
      id="top"
      className="relative isolate flex min-h-[min(100svh,52rem)] items-end overflow-hidden"
    >
      <img
        src={homeMorning}
        alt="A tidy open-plan living room and kitchen in morning light"
        fetchPriority="high"
        width={1792}
        height={1008}
        className="cover-photo absolute inset-0 -z-20 size-full object-cover"
      />
      {/* Darkens only the side and foot of the photo that the text sits on. */}
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-scrim/75 via-scrim/35 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-linear-to-t from-scrim/55 to-transparent" />

      <div className="mx-auto w-full max-w-6xl px-5 pt-32 pb-14 text-on-image sm:px-8 sm:pb-20">
        <h1 className="max-w-3xl text-[2.75rem] font-extrabold text-balance sm:text-6xl lg:text-7xl">
          A properly clean space, every time.
        </h1>
        <p className="mt-6 max-w-lg text-lg text-on-image/85">
          Careful, reliable cleaning for homes and workplaces. Choose a day and time that suits you,
          and we take care of the rest.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
          <Button asChild variant="onImage" size="xl">
            <a href="#book">
              Book a cleaning <ArrowRight />
            </a>
          </Button>
          <a
            href="#services"
            className="text-[0.9375rem] font-semibold underline decoration-on-image/40 underline-offset-[6px] transition-colors hover:decoration-on-image"
          >
            See what we do
          </a>
        </div>
      </div>
    </section>
  );
}

function Services({ onBook }: { onBook: (service: BookingInput["service"]) => void }) {
  return (
    <section id="services" className="mx-auto max-w-6xl px-5 py-24 sm:px-8 lg:py-32">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">Services</p>
          <h2 className="mt-3 text-4xl font-bold text-balance sm:text-5xl">
            Cleaning for homes and for work.
          </h2>
          <p className="mt-5 max-w-sm text-muted-foreground">
            Six services cover most of what our clients need. If yours is something in between, tell
            us in the booking notes.
          </p>
        </Reveal>

        <ul className="border-t border-border">
          {services.map((service, i) => (
            <li key={service.name} className="border-b border-border">
              <Reveal
                delay={i * 50}
                className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-4 py-7 sm:grid-cols-[2.75rem_minmax(0,1fr)_auto] sm:items-baseline"
              >
                <span className="text-sm font-medium text-muted-foreground tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <h3 className="text-xl font-bold">{service.name}</h3>
                  <p className="mt-2 max-w-md text-muted-foreground">{service.text}</p>
                </div>
                <a
                  href="#book"
                  aria-label={`Book ${service.name}`}
                  onClick={() => onBook(service.name)}
                  className="col-start-2 mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline sm:col-start-3 sm:mt-0"
                >
                  Book <ArrowRight className="size-4" />
                </a>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Standard() {
  return (
    <section id="standard" className="bg-surface">
      <div className="mx-auto grid max-w-6xl gap-14 px-5 py-24 sm:px-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-20 lg:py-32">
        <Reveal className="grid grid-cols-[minmax(0,5fr)_minmax(0,3fr)] items-end gap-4">
          <img
            src={officeDaylight}
            alt="A clean meeting room and office in daylight"
            width={1536}
            height={1024}
            loading="lazy"
            className="aspect-4/3 w-full rounded-md object-cover"
          />
          <img
            src={cleaningDetail}
            alt="Folded cleaning cloths and a spray bottle on a stone worktop"
            width={1152}
            height={1440}
            loading="lazy"
            className="aspect-3/4 w-full rounded-md object-cover"
          />
        </Reveal>

        <Reveal delay={100} className="lg:pt-6">
          <p className="eyebrow">Our standard</p>
          <h2 className="mt-3 text-4xl font-bold text-balance sm:text-5xl">
            The same care on every visit.
          </h2>
          <p className="mt-5 max-w-lg text-muted-foreground">
            A good clean is mostly about consistency. We work to a set method, so your space looks
            the same after the tenth visit as it did after the first.
          </p>
          <dl className="mt-10 grid gap-7">
            {standards.map(([title, text]) => (
              <div key={title} className="border-l-2 border-accent pl-5">
                <dt className="font-bold">{title}</dt>
                <dd className="mt-1 text-muted-foreground">{text}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

function Process() {
  return (
    <section id="process" className="mx-auto max-w-6xl px-5 py-24 sm:px-8 lg:py-32">
      <Reveal className="max-w-xl">
        <p className="eyebrow">How it works</p>
        <h2 className="mt-3 text-4xl font-bold text-balance sm:text-5xl">
          Booked in a minute, sorted from there.
        </h2>
      </Reveal>
      <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
        {steps.map((step, i) => (
          <li key={step.title}>
            <Reveal delay={i * 90} className="border-t border-foreground pt-6">
              <span className="text-sm font-medium text-muted-foreground">Step {i + 1}</span>
              <h3 className="mt-3 text-xl font-bold">{step.title}</h3>
              <p className="mt-2 text-muted-foreground">{step.text}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Booking(props: ComponentProps<typeof BookingForm>) {
  return (
    <section id="book" className="bg-surface">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20 lg:py-32">
        <Reveal>
          <p className="eyebrow">Book a cleaning</p>
          <h2 className="mt-3 text-4xl font-bold text-balance sm:text-5xl">
            Choose your day and time.
          </h2>
          <p className="mt-5 max-w-sm text-muted-foreground">
            Tell us what needs cleaning and when. We'll contact you to confirm before the visit —
            nothing is charged online.
          </p>
        </Reveal>
        <Reveal delay={100}>
          <div className="rounded-lg border border-border bg-card p-6 sm:p-10">
            <BookingForm {...props} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>
          <span className="font-extrabold text-foreground">Lustre &amp; Co.</span> — Cleaning for
          homes and workplaces.
        </p>
        <a href="#book" className="font-semibold text-foreground hover:underline">
          Book a cleaning
        </a>
      </div>
    </footer>
  );
}

function Index() {
  const [service, setService] = useState<string>(SERVICES[0]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <Services onBook={setService} />
        <Standard />
        <Process />
        <Booking service={service} onServiceChange={setService} />
      </main>
      <Footer />
    </div>
  );
}
