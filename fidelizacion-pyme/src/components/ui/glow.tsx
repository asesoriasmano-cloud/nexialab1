import { cn } from "@/lib/utils";

// Brillo de fondo (adaptado de «Hero with Mockup» de 21st.dev). Decorativo.
export function Glow({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 -z-10 h-[32rem]",
        "bg-[radial-gradient(ellipse_60%_55%_at_50%_0%,color-mix(in_oklch,var(--primary)_28%,transparent),transparent_75%)]",
        className,
      )}
    />
  );
}
