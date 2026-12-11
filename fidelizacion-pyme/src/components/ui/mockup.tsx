import { cn } from "@/lib/utils";

// Marco para mostrar el producto (adaptado de «Hero with Mockup» de 21st.dev).
export function Mockup({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "relative rounded-[1.75rem] border border-primary/10 bg-card/70 p-2 shadow-2xl shadow-foreground/20 backdrop-blur md:p-3",
        className,
      )}
    >
      <div className="overflow-hidden rounded-[1.25rem] border bg-background">{children}</div>
    </div>
  );
}
