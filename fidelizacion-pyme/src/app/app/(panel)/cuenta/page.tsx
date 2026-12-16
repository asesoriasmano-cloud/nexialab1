import { createClient } from "@/lib/supabase/server";
import { PasswordForm } from "./password-form";

export const metadata = { title: "Cuenta — Soy Fiel" };

export default async function CuentaPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return (
    <section className="space-y-5">
      <header className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight">Cuenta</h1>
        <p className="text-sm text-muted-foreground">
          Ingresas con <strong>{user?.email}</strong>. Crea una contraseña para entrar directo, sin
          esperar un correo, también desde la app instalada en tu celular.
        </p>
      </header>
      <PasswordForm />
    </section>
  );
}
