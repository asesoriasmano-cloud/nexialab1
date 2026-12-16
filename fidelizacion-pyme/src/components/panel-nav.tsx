"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/app", label: "Inicio", ownerOnly: false },
  { href: "/app/clientes", label: "Clientes", ownerOnly: true },
  { href: "/app/transacciones", label: "Transacciones", ownerOnly: true },
  { href: "/app/campanas", label: "Campañas", ownerOnly: true },
  { href: "/app/programa", label: "Programa", ownerOnly: true },
  { href: "/app/premios", label: "Premios y QR", ownerOnly: true },
  { href: "/app/equipo", label: "Equipo", ownerOnly: false },
  { href: "/app/cuenta", label: "Cuenta", ownerOnly: false },
];

export function PanelNav({ isOwner }: { isOwner: boolean }) {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Secciones"
      className="-mx-4 mb-6 flex gap-1.5 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0"
    >
      {links
        .filter((l) => isOwner || !l.ownerOnly)
        .map((l) => {
          const active = l.href === "/app" ? pathname === "/app" : pathname.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                  : "bg-card hover:bg-muted",
              )}
            >
              {l.label}
            </Link>
          );
        })}
    </nav>
  );
}
