"use client";

import { useActionState } from "react";
import { createReward, deleteReward, updateReward } from "@/app/app/(panel)/premios/actions";
import type { FormState } from "@/app/app/(panel)/programa/actions";
import { Field, FormStatus } from "@/components/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Reward } from "@/lib/queries";

export function NewRewardForm({ unit }: { unit: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createReward, undefined);
  const e = state?.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-3" key={state?.saved ? "ok" : "form"}>
      <Field id="new-name" label="Nuevo premio" error={e.name}>
        <Input id="new-name" name="name" placeholder="Ej: Postre del día" required />
      </Field>
      <Field id="new-cost" label={`Costo en ${unit}`} error={e.cost}>
        <Input id="new-cost" name="cost" type="number" inputMode="numeric" min={1} required />
      </Field>
      <FormStatus state={state} />
      <Button type="submit" variant="outline" className="w-full" disabled={pending}>
        + Agregar premio
      </Button>
    </form>
  );
}

export function RewardRow({ reward, unit }: { reward: Reward; unit: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateReward, undefined);
  const [delState, delAction, delPending] = useActionState<FormState, FormData>(
    deleteReward,
    undefined,
  );
  const e = state?.fieldErrors ?? {};
  return (
    <div className="space-y-2 rounded-lg border p-3">
      <form action={action} className="space-y-2">
        <input type="hidden" name="id" value={reward.id} />
        <div className="grid grid-cols-[1fr_6rem] gap-2">
          <Input aria-label="Nombre del premio" name="name" defaultValue={reward.name} required />
          <Input
            aria-label={`Costo en ${unit}`}
            name="cost"
            type="number"
            inputMode="numeric"
            min={1}
            defaultValue={reward.cost}
            required
          />
        </div>
        {(e.name || e.cost) && <p className="text-sm text-destructive">{e.name ?? e.cost}</p>}
        <div className="flex items-center justify-between gap-2">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="active" defaultChecked={reward.active} /> Activo
          </label>
          <Button type="submit" size="sm" disabled={pending}>
            Guardar
          </Button>
        </div>
        <FormStatus state={state} />
      </form>
      <form action={delAction} className="flex items-center justify-between gap-2">
        <input type="hidden" name="id" value={reward.id} />
        <FormStatus state={delState} />
        <Button
          type="submit"
          variant="ghost"
          size="sm"
          className="ml-auto text-destructive"
          disabled={delPending}
        >
          Eliminar
        </Button>
      </form>
    </div>
  );
}
