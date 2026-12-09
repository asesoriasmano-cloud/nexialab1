import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { safeNext } from "@/lib/validation/auth";

export const metadata = { title: "Crea tu programa de fidelización — PuntoFiel" };

export default async function RegistroPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  return (
    <>
      <header className="space-y-1 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Crea tu programa de fidelización</h1>
        <p className="text-sm text-muted-foreground">
          En 10 minutos tu negocio tiene tarjeta de sellos o puntos.
        </p>
      </header>
      <AuthForm next={safeNext(next)} urlError={error} />
      <p className="text-center text-sm text-muted-foreground">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="underline">
          Ingresa
        </Link>
      </p>
    </>
  );
}
