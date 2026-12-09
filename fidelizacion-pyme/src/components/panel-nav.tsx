"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/app", label: "Inicio" },
  { href: "/app/programa", label: "Programa" },
  { href: "/app/premios", label: "Premios y QR" },
  { href: "/app/equipo", label: "Equipo" },
];

export function PanelNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Secciones" className="mb-6 flex gap-1.5 overflow-x-auto">
      {links.map((l) => {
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
