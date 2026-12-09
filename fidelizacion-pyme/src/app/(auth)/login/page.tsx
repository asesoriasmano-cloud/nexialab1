import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { safeNext } from "@/lib/validation/auth";

export const metadata = { title: "Ingresa a PuntoFiel — PuntoFiel" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  return (
    <>
      <header className="space-y-1 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Ingresa a PuntoFiel</h1>
        <p className="text-sm text-muted-foreground">
          Te enviamos un enlace por correo, sin contraseña.
        </p>
      </header>
      <AuthForm next={safeNext(next)} urlError={error} />
      <p className="text-center text-sm text-muted-foreground">
        ¿Aún no tienes cuenta?{" "}
        <Link href="/registro" className="underline">
          Crea tu programa
        </Link>
      </p>
    </>
  );
}
