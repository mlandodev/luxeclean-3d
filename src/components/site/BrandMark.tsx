import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn("size-5 text-gold", className)}>
      <path
        fill="currentColor"
        d="M32 6c1.9 14.6 11.4 24.1 26 26-14.6 1.9-24.1 11.4-26 26-1.9-14.6-11.4-24.1-26-26 14.6-1.9 24.1-11.4 26-26z"
      />
    </svg>
  );
}
