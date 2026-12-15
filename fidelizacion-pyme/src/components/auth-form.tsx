"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signInWithEmail, signInWithGoogle, type AuthState } from "@/app/(auth)/actions";

// Google solo se muestra cuando el proveedor ya está activado en Supabase (ver docs/DEPLOY.md).
// Sin eso, el botón llevaba a un error «provider is not enabled».
const GOOGLE_ENABLED = process.env.NEXT_PUBLIC_GOOGLE_AUTH === "true";

export function AuthForm({ next, urlError }: { next: string; urlError?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(signInWithEmail, undefined);
  const urlMessage =
    urlError === "enlace"
      ? "El enlace expiró, ya fue usado o lo abriste en otro navegador o dispositivo. Pide uno nuevo y ábrelo donde lo pediste."
      : urlError === "google"
        ? "No pudimos ingresar con Google. Inténtalo de nuevo."
        : undefined;
  const error = state?.error ?? urlMessage;

  if (state?.sent) {
    return (
      <div role="status" className="space-y-2 text-center">
        <p className="font-medium">Revisa tu correo 📬</p>
        <p className="text-sm text-muted-foreground">
          Te enviamos un enlace a <strong>{state.sent}</strong>. Ábrelo en el mismo navegador y
          dispositivo donde lo pediste. Pide solo uno: si lo pides varias veces, el servicio de
          correo se bloquea unos minutos.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <form action={action} className="space-y-3">
        <input type="hidden" name="next" value={next} />
        <div className="space-y-1.5">
          <Label htmlFor="email">Correo</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="tu@negocio.cl"
            required
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Enviando…" : "Enviarme un enlace de acceso"}
        </Button>
      </form>
      {GOOGLE_ENABLED && (
        <>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" /> o <span className="h-px flex-1 bg-border" />
          </div>
          <form action={signInWithGoogle}>
            <input type="hidden" name="next" value={next} />
            <Button type="submit" variant="outline" className="w-full">
              Continuar con Google
            </Button>
          </form>
        </>
      )}
    </div>
  );
}
