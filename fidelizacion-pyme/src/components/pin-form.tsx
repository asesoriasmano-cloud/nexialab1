"use client";

import { useActionState } from "react";
import { unlockCaja, type PinState } from "@/app/caja/actions";
import { InstallButton } from "@/components/card-extras";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function PinForm({ businessName }: { businessName: string }) {
  const [state, action, pending] = useActionState<PinState, FormData>(unlockCaja, undefined);
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 p-6">
      <header className="space-y-1 text-center">
        <p className="text-xs text-muted-foreground">{businessName}</p>
        <h1 className="text-2xl font-semibold tracking-tight">Abrir caja</h1>
        <p className="text-sm text-muted-foreground">Ingresa tu PIN de 4 dígitos.</p>
      </header>
      <form action={action} className="space-y-3">
        <label htmlFor="pin" className="sr-only">
          PIN
        </label>
        <Input
          id="pin"
          name="pin"
          type="password"
          inputMode="numeric"
          pattern="[0-9]{4}"
          maxLength={4}
          autoComplete="off"
          autoFocus
          required
          placeholder="••••"
          className="h-14 text-center text-2xl tracking-[0.5em]"
        />
        {state?.error && (
          <p role="alert" className="text-center text-sm text-destructive">
            {state.error}
          </p>
        )}
        <Button type="submit" className="h-12 w-full text-base" disabled={pending}>
          {pending ? "Abriendo…" : "Abrir caja"}
        </Button>
      </form>
      <InstallButton />
    </main>
  );
}
