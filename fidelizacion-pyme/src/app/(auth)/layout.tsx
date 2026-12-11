import { Stamp } from "lucide-react";
import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 p-6">
      <Link
        href="/"
        className="flex items-center justify-center gap-2 text-lg font-semibold tracking-tight text-primary"
      >
        <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/25">
          <Stamp className="size-4" aria-hidden />
        </span>
        PuntoFiel
      </Link>
      <div className="space-y-6 rounded-3xl bg-card p-6 shadow-lg shadow-foreground/5 ring-1 ring-foreground/10">
        {children}
      </div>
    </main>
  );
}
