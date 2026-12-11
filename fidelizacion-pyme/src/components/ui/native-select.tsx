import * as React from "react";
import { cn } from "@/lib/utils";

/** <select> nativo con el mismo estilo que Input: mejor UX en celular que un menú custom. */
export function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-11 w-full min-w-0 rounded-xl border border-input bg-background px-3 py-1 text-base outline-none md:h-10 transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30",
        className,
      )}
      {...props}
    />
  );
}
