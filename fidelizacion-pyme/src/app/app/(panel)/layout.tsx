import { Stamp } from "lucide-react";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { signOut } from "@/app/(auth)/actions";
import { InstallButton } from "@/components/card-extras";
import { PanelNav } from "@/components/panel-nav";
import { getCurrentBusiness } from "@/lib/session";

// Panel del dueño. Sin negocio todavía -> asistente de creación.
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const business = await getCurrentBusiness();
  if (!business) redirect("/app/nuevo");

  return (
    <div className="mx-auto min-h-dvh max-w-5xl p-4 md:p-6">
      <header className="mb-5 flex items-center justify-between gap-3 border-b pb-4">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/25">
            <Stamp className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-xs text-muted-foreground">PuntoFiel</p>
            <p className="font-semibold leading-tight">{business.name}</p>
          </div>
        </div>
        <form action={signOut}>
          <Button type="submit" variant="outline" size="sm">
            Salir
          </Button>
        </form>
      </header>
      <PanelNav isOwner={business.role === "owner"} />
      {children}
      <aside className="mx-auto mt-8 max-w-sm space-y-2 border-t pt-6 text-center">
        <p className="text-sm text-muted-foreground">Ten la caja a un toque en tu celular.</p>
        <InstallButton />
      </aside>
    </div>
  );
}
