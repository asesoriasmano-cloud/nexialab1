import { redirect } from "next/navigation";
import { CreateBusinessForm } from "@/components/create-business-form";
import { getCurrentBusiness } from "@/lib/session";

export const metadata = { title: "Crea tu negocio — PuntoFiel" };

export default async function NuevoNegocioPage() {
  if (await getCurrentBusiness()) redirect("/app");
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 p-6">
      <header className="space-y-1 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Crea tu negocio</h1>
        <p className="text-sm text-muted-foreground">
          Con esto tus clientes se inscribirán escaneando tu QR. Podrás cambiar el nombre después.
        </p>
      </header>
      <CreateBusinessForm />
    </main>
  );
}
