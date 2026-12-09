"use client";

import { useActionState } from "react";
import { inviteStaff, setMyPin } from "@/app/app/(panel)/equipo/actions";
import { Field, FormStatus } from "@/components/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { FormState } from "@/lib/form-state";

export function PinForm({ hasPin }: { hasPin: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(setMyPin, undefined);
  const e = state?.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4">
      <Field
        id="pin"
        label={hasPin ? "Nuevo PIN (4 números)" : "PIN (4 números)"}
        hint="Lo pides al abrir la caja. Cambiarlo cierra las cajas abiertas con el PIN anterior."
        error={e.pin}
      >
        <Input
          id="pin"
          name="pin"
          type="password"
          inputMode="numeric"
          maxLength={4}
          autoComplete="off"
          required
        />
      </Field>
      <Field id="pin_confirm" label="Repite el PIN" error={e.pin_confirm}>
        <Input
          id="pin_confirm"
          name="pin_confirm"
          type="password"
          inputMode="numeric"
          maxLength={4}
          autoComplete="off"
          required
        />
      </Field>
      <FormStatus state={state} />
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Guardando…" : hasPin ? "Cambiar PIN" : "Guardar PIN"}
      </Button>
    </form>
  );
}

export function InviteForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(inviteStaff, undefined);
  const e = state?.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4">
      <Field
        id="email"
        label="Correo de la persona"
        hint="Cuando entre a PuntoFiel con este correo, quedará en tu equipo como cajero."
        error={e.email}
      >
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="off"
          placeholder="cajera@minegocio.cl"
          required
        />
      </Field>
      <FormStatus state={state} />
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Invitando…" : "Invitar cajero"}
      </Button>
    </form>
  );
}
