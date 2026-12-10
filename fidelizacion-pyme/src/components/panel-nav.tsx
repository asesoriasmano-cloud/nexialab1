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
];

export function PanelNav({ isOwner }: { isOwner: boolean }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Secciones" className="mb-6 flex gap-1.5 overflow-x-auto">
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
                "whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-background hover:bg-muted",
              )}
            >
              {l.label}
            </Link>
          );
        })}
    </nav>
  );
}
