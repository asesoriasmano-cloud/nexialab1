"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  signInWithEmail,
  signInWithGoogle,
  signInWithPassword,
  signUpWithPassword,
  type AuthState,
} from "@/app/(auth)/actions";

// Google solo se muestra cuando el proveedor ya está activado en Supabase (ver docs/DEPLOY.md).
// Sin eso, el botón llevaba a un error «provider is not enabled».
const GOOGLE_ENABLED = process.env.NEXT_PUBLIC_GOOGLE_AUTH === "true";

export function AuthForm({
  next,
  urlError,
  mode = "login",
}: {
  next: string;
  urlError?: string;
  mode?: "login" | "registro";
}) {
  const [usePassword, setUsePassword] = useState(true);
  const [linkState, linkAction, linkPending] = useActionState<AuthState, FormData>(
    signInWithEmail,
    undefined,
  );
  const [passState, passAction, passPending] = useActionState<AuthState, FormData>(
    mode === "login" ? signInWithPassword : signUpWithPassword,
    undefined,
  );
  const state = usePassword ? passState : linkState;
  const pending = usePassword ? passPending : linkPending;
  const urlMessage =
    urlError === "enlace"
      ? "El enlace expiró, ya fue usado o lo abriste en otro navegador o dispositivo. Si ya confirmaste tu correo, ingresa con tu contraseña; si no, pide un enlace nuevo."
      : urlError === "google"
        ? "No pudimos ingresar con Google. Inténtalo de nuevo."
        : undefined;
  const error = state?.error ?? urlMessage;

  if (state?.sent) {
    return (
      <div role="status" className="space-y-2 text-center">
        <p className="font-medium">Revisa tu correo 📬</p>
        <p className="text-sm text-muted-foreground">
          Te enviamos un enlace a <strong>{state.sent}</strong>.{" "}
          {usePassword
            ? "Confírmalo y luego ingresa con tu contraseña, desde cualquier dispositivo."
            : "Ábrelo en el mismo navegador y dispositivo donde lo pediste. Pide solo uno: si lo pides varias veces, el servicio de correo se bloquea unos minutos."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <form action={usePassword ? passAction : linkAction} className="space-y-3">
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
        {usePassword && (
          <div className="space-y-1.5">
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              placeholder={mode === "login" ? "Tu contraseña" : "Mínimo 8 caracteres"}
              minLength={mode === "login" ? undefined : 8}
              required
            />
          </div>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={pending}>
          {usePassword
            ? pending
              ? mode === "login"
                ? "Ingresando…"
                : "Creando cuenta…"
              : mode === "login"
                ? "Ingresar"
                : "Crear cuenta"
            : pending
              ? "Enviando…"
              : "Enviarme un enlace de acceso"}
        </Button>
        <button
          type="button"
          onClick={() => setUsePassword((v) => !v)}
          className="w-full text-center text-sm text-muted-foreground underline"
        >
          {usePassword ? "Prefiero recibir un enlace por correo" : "Usar mi contraseña"}
        </button>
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
