import { InviteForm, PinForm } from "@/components/team-forms";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentBusiness, requireUser } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { removeMember, revokeInvitation } from "./actions";

export const metadata = { title: "Equipo — PuntoFiel" };

type Member = { id: string; user_id: string; role: "owner" | "staff"; display_name: string | null };
type Invitation = { id: string; email: string };

export default async function EquipoPage() {
  const business = (await getCurrentBusiness())!;
  const user = await requireUser();
  const supabase = await createClient();
  const isOwner = business.role === "owner";

  const [{ data: hasPin }, { data: members }, { data: invitations }] = await Promise.all([
    supabase.rpc("has_pin", { p_business: business.id }),
    supabase
      .from("memberships")
      .select("id, user_id, role, display_name")
      .eq("business_id", business.id)
      .order("role", { ascending: true }),
    isOwner
      ? supabase
          .from("invitations")
          .select("id, email")
          .eq("business_id", business.id)
          .is("accepted_at", null)
          .order("created_at", { ascending: true })
      : Promise.resolve({ data: [] as Invitation[] }),
  ]);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Mi PIN de caja</CardTitle>
        </CardHeader>
        <CardContent>
          {!hasPin && (
            <p className="mb-3 text-sm text-muted-foreground">
              Aún no defines tu PIN: sin él no puedes abrir la caja.
            </p>
          )}
          <PinForm hasPin={Boolean(hasPin)} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Equipo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <ul className="divide-y">
            {((members as Member[] | null) ?? []).map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <span>
                  {m.display_name || "Sin nombre"}
                  {m.user_id === user.id && " (tú)"}
                  <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">
                    {m.role === "owner" ? "Dueño" : "Cajero"}
                  </span>
                </span>
                {isOwner && m.role === "staff" && (
                  <form action={removeMember}>
                    <input type="hidden" name="id" value={m.id} />
                    <Button
                      type="submit"
                      variant="outline"
                      size="sm"
                      aria-label={`Quitar a ${m.display_name ?? "cajero"}`}
                    >
                      Quitar
                    </Button>
                  </form>
                )}
              </li>
            ))}
          </ul>

          {isOwner && ((invitations as Invitation[] | null) ?? []).length > 0 && (
            <div>
              <h3 className="mb-1 text-sm font-medium">Invitaciones pendientes</h3>
              <ul className="divide-y">
                {((invitations as Invitation[]) ?? []).map((i) => (
                  <li key={i.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <span>{i.email}</span>
                    <form action={revokeInvitation}>
                      <input type="hidden" name="id" value={i.id} />
                      <Button
                        type="submit"
                        variant="outline"
                        size="sm"
                        aria-label={`Cancelar invitación de ${i.email}`}
                      >
                        Cancelar
                      </Button>
                    </form>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {isOwner ? (
            <div className="border-t pt-4">
              <InviteForm />
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Solo el dueño puede invitar o quitar personas.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
