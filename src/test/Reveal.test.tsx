import { render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { Reveal } from "@/components/site/Reveal";

afterEach(() => {
  vi.unstubAllGlobals();
});

it("renders content without IntersectionObserver", () => {
  vi.stubGlobal("IntersectionObserver", undefined);
  render(<Reveal>Services</Reveal>);
  expect(screen.getByText("Services")).not.toHaveClass("is-pending");
});

it("only hides content after observing it off screen, then reveals it once", () => {
  const observe = vi.fn();
  const disconnect = vi.fn();
  let report!: (isIntersecting: boolean) => void;
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        report = (isIntersecting) => callback([{ isIntersecting }]);
      }
      observe = observe;
      disconnect = disconnect;
    },
  );

  render(<Reveal>Services</Reveal>);
  const section = screen.getByText("Services");
  expect(observe).toHaveBeenCalledWith(section);
  expect(section).not.toHaveClass("is-pending");
  report(false);
  expect(section).toHaveClass("is-pending");
  report(true);
  expect(section).not.toHaveClass("is-pending");
  expect(disconnect).toHaveBeenCalledOnce();
});
