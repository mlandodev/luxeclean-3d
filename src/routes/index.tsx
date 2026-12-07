import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUpRight,
  Building2,
  Gem,
  HardHat,
  Home,
  KeyRound,
  Sparkles,
} from "lucide-react";
import { lazy, Suspense, type CSSProperties } from "react";

import detailMarble from "@/assets/detail-marble.jpg";
import interiorLiving from "@/assets/interior-living.jpg";
import { BookingForm } from "@/components/site/BookingForm";
import { BrandMark } from "@/components/site/BrandMark";
import { Reveal } from "@/components/site/Reveal";
import { TiltCard } from "@/components/site/TiltCard";
import { Button } from "@/components/ui/button";

// The 3D scene needs a browser, so it loads after the page itself.
const HeroScene = lazy(() => import("@/components/site/HeroScene"));

const DESCRIPTION =
  "Lustre & Co. brings a five-star standard of clean to fine homes and workplaces. Choose your service, day and time, and book online in a minute.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lustre & Co. — Luxury Cleaning for Homes and Workplaces" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Lustre & Co. — Luxury Cleaning for Homes and Workplaces" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const services = [
  {
    icon: Home,
    name: "Signature Home Clean",
    text: "A recurring, room-by-room ritual that keeps your home effortlessly immaculate.",
  },
  {
    icon: Sparkles,
    name: "Deep Restoration Clean",
    text: "Every surface, edge and hidden corner returned to the way it looked on day one.",
  },
  {
    icon: Building2,
    name: "Executive Office Care",
    text: "Discreet, after-hours care for offices, studios and boutiques that receive guests.",
  },
  {
    icon: HardHat,
    name: "After-Build Reveal",
    text: "Dust, residue and builders' traces removed so the finished space can finally be seen.",
  },
  {
    icon: KeyRound,
    name: "Move-In & Move-Out",
    text: "Hand over the keys, or receive them, to a space that feels entirely new.",
  },
  {
    icon: Gem,
    name: "Fine Surfaces & Upholstery",
    text: "Specialist attention for marble, brass, timber, glass and delicate fabrics.",
  },
];

const steps = [
  {
    title: "Reserve",
    text: "Pick your service, a day and a time that suits you. It takes about a minute.",
  },
  {
    title: "We prepare",
    text: "We confirm the details with you and tailor the visit to your space and its finishes.",
  },
  {
    title: "The reveal",
    text: "Your team arrives on time, works quietly and leaves every room gleaming.",
  },
];

const marquee = [
  "Private residences",
  "Penthouses",
  "Executive offices",
  "Boutiques",
  "Studios",
  "Guest houses",
  "Show homes",
];

function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/60 backdrop-blur-xl">
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 sm:px-8 md:flex md:justify-between">
        <a href="#top" className="flex min-w-0 items-center gap-2.5">
          <BrandMark className="shrink-0" />
          <span className="truncate font-display text-2xl tracking-wide">Lustre &amp; Co.</span>
        </a>
        <nav
          aria-label="Main"
          className="hidden items-center gap-9 text-xs uppercase tracking-[0.24em] text-muted-foreground md:flex"
        >
          <a href="#services" className="transition-colors hover:text-gold">
            Services
          </a>
          <a href="#standard" className="transition-colors hover:text-gold">
            Our standard
          </a>
          <a href="#process" className="transition-colors hover:text-gold">
            How it works
          </a>
        </nav>
        <Button asChild variant="luxe" size="pill" className="shrink-0">
          <a href="#book">Book now</a>
        </Button>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="relative isolate flex min-h-svh items-center overflow-hidden">
      <div className="absolute inset-0 -z-20 bg-veil" />
      <div className="absolute inset-0 -z-10">
        <ClientOnly fallback={null}>
          <Suspense fallback={null}>
            <HeroScene />
          </Suspense>
        </ClientOnly>
      </div>
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-t from-background to-transparent" />

      <div className="mx-auto w-full max-w-7xl px-5 pt-28 pb-24 sm:px-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Luxury cleaning · Homes &amp; workplaces</p>
          <h1 className="mt-7 font-display text-6xl leading-[0.95] font-medium text-balance sm:text-7xl lg:text-8xl">
            The art of an <em className="text-gradient-gold font-normal">immaculate</em> space.
          </h1>
          <p className="mt-8 max-w-md text-lg leading-relaxed text-muted-foreground">
            Meticulous, discreet cleaning for the places that matter most to you — finished to a
            five-star standard, every single visit.
          </p>
          <div className="mt-11 flex flex-wrap items-center gap-4">
            <Button asChild variant="luxe" size="xl">
              <a href="#book">
                Book a cleaning <ArrowUpRight />
              </a>
            </Button>
            <Button asChild variant="ghostLuxe" size="xl">
              <a href="#services">Explore services</a>
            </Button>
          </div>
        </div>
      </div>

      <a
        href="#services"
        aria-label="Scroll to services"
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 text-muted-foreground transition-colors hover:text-gold sm:block"
      >
        <ArrowDown className="size-5 animate-bounce" />
      </a>
    </section>
  );
}

function Marquee() {
  const items = [...marquee, ...marquee];
  return (
    <div className="overflow-hidden border-y border-border bg-surface py-5" aria-hidden="true">
      <div className="flex w-max animate-[drift_40s_linear_infinite] motion-reduce:animate-none">
        {items.map((item, i) => (
          <span
            key={i}
            className="flex items-center gap-8 pr-8 font-display text-2xl whitespace-nowrap text-muted-foreground italic"
          >
            {item}
            <BrandMark className="size-3" />
          </span>
        ))}
      </div>
    </div>
  );
}

function Services() {
  return (
    <section id="services" className="mx-auto max-w-7xl px-5 py-28 sm:px-8 lg:py-36">
      <Reveal className="max-w-2xl">
        <p className="eyebrow">Services</p>
        <h2 className="mt-5 font-display text-5xl leading-tight font-medium text-balance sm:text-6xl">
          Care, composed for <em className="text-gradient-gold font-normal">every</em> space.
        </h2>
      </Reveal>

      <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {services.map(({ icon: Icon, name, text }, i) => (
          <Reveal key={name} delay={(i % 3) * 110}>
            <TiltCard className="rounded-xl border border-border bg-card/70 p-8 shadow-deep hover:border-gold/50">
              <div className="tilt-lift">
                <span className="flex size-12 items-center justify-center rounded-full border border-gold/40 text-gold">
                  <Icon className="size-5" strokeWidth={1.25} />
                </span>
                <h3 className="mt-8 font-display text-3xl">{name}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{text}</p>
                <a
                  href="#book"
                  className="mt-8 inline-flex items-center gap-2 text-xs tracking-[0.22em] text-gold uppercase transition-opacity hover:opacity-80"
                >
                  Book this <ArrowUpRight className="size-4" />
                </a>
              </div>
            </TiltCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Standard() {
  return (
    <section id="standard" className="relative overflow-hidden bg-surface">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 py-28 sm:px-8 lg:grid-cols-2 lg:py-36">
        <Reveal className="relative mx-auto w-full max-w-md lg:mx-0">
          <div className="tilt-scene">
            <div
              className="float-slow overflow-hidden rounded-xl shadow-deep"
              style={{ "--tilt-y": "9deg" } as CSSProperties}
            >
              <img
                src={interiorLiving}
                alt="A spotless penthouse living room with a polished marble floor at dusk"
                width={1152}
                height={1440}
                loading="lazy"
                className="aspect-4/5 w-full object-cover"
              />
            </div>
          </div>
          <div className="absolute -right-4 -bottom-10 w-2/5 overflow-hidden rounded-lg border border-gold/40 shadow-deep sm:-right-10">
            <img
              src={detailMarble}
              alt="A gleaming green marble basin with a brushed brass tap"
              width={1152}
              height={1440}
              loading="lazy"
              className="aspect-4/5 w-full object-cover"
            />
          </div>
        </Reveal>

        <Reveal delay={120}>
          <p className="eyebrow">Our standard</p>
          <h2 className="mt-5 font-display text-5xl leading-tight font-medium text-balance sm:text-6xl">
            Clean you can see. <em className="text-gradient-gold font-normal">Calm</em> you can
            feel.
          </h2>
          <p className="mt-7 max-w-lg text-lg leading-relaxed text-muted-foreground">
            We treat every space the way a fine hotel treats its best suite: methodically, quietly
            and with real respect for the materials in it.
          </p>
          <ul className="mt-10 grid gap-6">
            {[
              [
                "Detail, first",
                "Edges, fittings, reflections — the small things that make a room feel finished.",
              ],
              [
                "Gentle on your finishes",
                "Products and methods matched to marble, timber, brass and fabric.",
              ],
              [
                "Discreet by nature",
                "The same trusted team, working around your day and your privacy.",
              ],
            ].map(([title, text]) => (
              <li key={title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-5">
                <BrandMark className="mt-1.5 size-4 shrink-0" />
                <div className="min-w-0">
                  <h3 className="font-display text-2xl">{title}</h3>
                  <p className="mt-1 text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

function Process() {
  return (
    <section id="process" className="mx-auto max-w-7xl px-5 py-28 sm:px-8 lg:py-36">
      <Reveal className="max-w-2xl">
        <p className="eyebrow">How it works</p>
        <h2 className="mt-5 font-display text-5xl leading-tight font-medium text-balance sm:text-6xl">
          Three steps to a space that <em className="text-gradient-gold font-normal">shines</em>.
        </h2>
      </Reveal>
      <ol className="mt-16 grid gap-10 md:grid-cols-3">
        {steps.map((step, i) => (
          <li key={step.title}>
            <Reveal delay={i * 130} className="border-t border-border pt-8">
              <span className="text-gradient-gold font-display text-7xl italic">0{i + 1}</span>
              <h3 className="mt-4 font-display text-3xl">{step.title}</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{step.text}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Booking() {
  return (
    <section id="book" className="relative isolate overflow-hidden bg-surface">
      <div className="absolute inset-0 -z-10 bg-veil opacity-70" />
      <div className="mx-auto grid max-w-7xl gap-16 px-5 py-28 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:py-36">
        <Reveal>
          <p className="eyebrow">Book a cleaning</p>
          <h2 className="mt-5 font-display text-5xl leading-tight font-medium text-balance sm:text-6xl">
            Reserve your <em className="text-gradient-gold font-normal">moment</em> of calm.
          </h2>
          <p className="mt-7 max-w-md text-lg leading-relaxed text-muted-foreground">
            Choose the service, the day and the time. We'll confirm with you personally before your
            visit.
          </p>
        </Reveal>
        <Reveal delay={120}>
          <div className="rounded-xl border border-border bg-card/80 p-7 shadow-deep backdrop-blur-sm sm:p-11">
            <BookingForm />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 py-10 text-sm text-muted-foreground sm:flex-row sm:px-8">
        <div className="flex items-center gap-2.5">
          <BrandMark className="size-4" />
          <span className="font-display text-xl text-foreground">Lustre &amp; Co.</span>
        </div>
        <p>Luxury cleaning for homes and workplaces.</p>
        <a href="#book" className="text-xs tracking-[0.22em] text-gold uppercase hover:opacity-80">
          Book a cleaning
        </a>
      </div>
    </footer>
  );
}

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <Marquee />
        <Services />
        <Standard />
        <Process />
        <Booking />
      </main>
      <Footer />
    </div>
  );
}
