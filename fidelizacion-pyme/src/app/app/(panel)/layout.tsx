import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { signOut } from "@/app/(auth)/actions";
import { PanelNav } from "@/components/panel-nav";
import { getCurrentBusiness } from "@/lib/session";

// Panel del dueño. Sin negocio todavía -> asistente de creación.
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const business = await getCurrentBusiness();
  if (!business) redirect("/app/nuevo");

  return (
    <div className="mx-auto min-h-dvh max-w-5xl p-4 md:p-6">
      <header className="mb-6 flex items-center justify-between gap-3 border-b pb-3">
        <div>
          <p className="text-xs text-muted-foreground">PuntoFiel</p>
          <p className="font-semibold">{business.name}</p>
        </div>
        <form action={signOut}>
          <Button type="submit" variant="outline" size="sm">
            Salir
          </Button>
        </form>
      </header>
      <PanelNav isOwner={business.role === "owner"} />
      {children}
    </div>
  );
}
