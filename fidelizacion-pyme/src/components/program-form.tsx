"use client";

import { useActionState, useState } from "react";
import { saveProgram, type FormState } from "@/app/app/(panel)/programa/actions";
import { Field, FormStatus } from "@/components/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import type { Program } from "@/lib/queries";

export function ProgramForm({
  program,
  typeLocked,
}: {
  program: Program | null;
  typeLocked: boolean;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProgram, undefined);
  const [type, setType] = useState<Program["type"]>(program?.type ?? "stamps");
  const e = state?.fieldErrors ?? {};

  return (
    <form action={action} className="space-y-4">
      <Field
        id="type"
        label="Tipo de programa"
        hint={
          typeLocked
            ? "Ya hay tarjetas emitidas: no se puede cambiar entre sellos y puntos."
            : undefined
        }
      >
        <NativeSelect
          id="type"
          value={type}
          disabled={typeLocked}
          onChange={(ev) => setType(ev.target.value as Program["type"])}
        >
          <option value="stamps">Sellos (ej. 8 cafés y el 9° gratis)</option>
          <option value="points">Puntos (por cada $1.000 gastados)</option>
        </NativeSelect>
        {/* El <select> deshabilitado no se envía: el tipo viaja siempre en este campo oculto. */}
        <input type="hidden" name="type" value={type} />
      </Field>

      <Field id="name" label="Nombre del programa" error={e.name}>
        <Input
          id="name"
          name="name"
          defaultValue={program?.name ?? ""}
          placeholder="Ej: Club Peñuelas"
          required
        />
      </Field>

      {type === "stamps" ? (
        <>
          <Field id="stamps_goal" label="Sellos para el premio" error={e.stamps_goal}>
            <Input
              id="stamps_goal"
              name="stamps_goal"
              type="number"
              inputMode="numeric"
              min={1}
              max={100}
              defaultValue={program?.stamps_goal ?? 8}
              required
            />
          </Field>
          <Field
            id="min_amount_per_stamp"
            label="Monto mínimo por sello (CLP)"
            hint="0 si das un sello por cualquier compra."
            error={e.min_amount_per_stamp}
          >
            <Input
              id="min_amount_per_stamp"
              name="min_amount_per_stamp"
              type="number"
              inputMode="numeric"
              min={0}
              defaultValue={program?.min_amount_per_stamp ?? 0}
              required
            />
          </Field>
        </>
      ) : (
        <>
          <Field id="points_per_1000" label="Puntos por cada $1.000" error={e.points_per_1000}>
            <Input
              id="points_per_1000"
              name="points_per_1000"
              type="number"
              inputMode="numeric"
              min={1}
              max={1000}
              defaultValue={program?.points_per_1000 ?? 1}
              required
            />
          </Field>
          <Field
            id="points_expire_months"
            label="Los puntos vencen a los (meses)"
            hint="Déjalo vacío si no vencen."
            error={e.points_expire_months}
          >
            <Input
              id="points_expire_months"
              name="points_expire_months"
              type="number"
              inputMode="numeric"
              min={1}
              max={60}
              defaultValue={program?.points_expire_months ?? ""}
            />
          </Field>
        </>
      )}

      <Field
        id="cooldown_minutes"
        label="Minutos entre sellos (antifraude)"
        hint="Evita que un mismo cliente sume dos veces seguidas."
        error={e.cooldown_minutes}
      >
        <Input
          id="cooldown_minutes"
          name="cooldown_minutes"
          type="number"
          inputMode="numeric"
          min={0}
          max={1440}
          defaultValue={program?.cooldown_minutes ?? 30}
          required
        />
      </Field>

      <label className="flex items-start gap-3 rounded-xl border p-3 text-sm">
        <input
          type="checkbox"
          name="show_amounts"
          defaultChecked={program?.show_amounts ?? false}
          className="mt-0.5 size-5 shrink-0 accent-primary"
        />
        <span>
          <span className="font-medium">Mostrar a mis clientes el monto de cada compra</span>
          <span className="mt-0.5 block text-muted-foreground">
            En «Mis movimientos» verán, por ejemplo, «Sumaste 25 puntos · $25.000». Solo se ve el
            monto: nunca quién los atendió. Recomendado si acumulas por dinero gastado.
          </span>
        </span>
      </label>

      <FormStatus state={state} />
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Guardando…" : program ? "Guardar programa" : "Crear programa"}
      </Button>
    </form>
  );
}
