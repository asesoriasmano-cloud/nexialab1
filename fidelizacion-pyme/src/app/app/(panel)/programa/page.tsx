import { BrandingForm } from "@/components/branding-form";
import { ProgramForm } from "@/components/program-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getActiveProgram, getBranding, hasCards } from "@/lib/queries";
import { getCurrentBusiness } from "@/lib/session";

export const metadata = { title: "Programa — PuntoFiel" };

export default async function ProgramaPage() {
  const business = (await getCurrentBusiness())!; // el layout del panel garantiza que existe
  const [program, branding] = await Promise.all([getActiveProgram(), getBranding(business.id)]);
  const locked = program ? await hasCards(program.id) : false;

  if (business.role !== "owner")
    return <p className="text-muted-foreground">Solo el dueño puede configurar el programa.</p>;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Tu programa de fidelización</CardTitle>
        </CardHeader>
        <CardContent>
          <ProgramForm program={program} typeLocked={locked} />
        </CardContent>
      </Card>
      {branding && (
        <Card>
          <CardHeader>
            <CardTitle>Marca</CardTitle>
          </CardHeader>
          <CardContent>
            <BrandingForm branding={branding} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
