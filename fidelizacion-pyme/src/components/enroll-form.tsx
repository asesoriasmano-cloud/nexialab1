"use client";

import Link from "next/link";
import { useActionState } from "react";
import { enroll } from "@/app/u/[slug]/actions";
import { Field, FormStatus } from "@/components/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { FormState } from "@/lib/form-state";

export function EnrollForm({ slug, businessName }: { slug: string; businessName: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    enroll.bind(null, slug),
    undefined,
  );
  const e = state?.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4">
      <Field id="name" label="Nombre" error={e.name}>
        <Input id="name" name="name" autoComplete="name" placeholder="Ej: Camila Rojas" required />
      </Field>
      <Field id="phone" label="Celular" error={e.phone}>
        <Input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+56 9 1234 5678"
          required
        />
      </Field>
      <Field
        id="birthday"
        label="Cumpleaños (opcional)"
        hint="Para saludarte en tu día."
        error={e.birthday}
      >
        <Input id="birthday" name="birthday" type="date" autoComplete="bday" />
      </Field>
      <div className="space-y-1">
        {/* Sin marcar por defecto: el consentimiento debe ser un acto explícito. */}
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="consent" required className="mt-0.5 size-4" />
          <span>
            Acepto que {businessName} use mis datos para este programa y me contacte por WhatsApp.
            Puedo pedir que los borren cuando quiera.{" "}
            <Link href="/privacidad" className="underline" target="_blank">
              Más información
            </Link>
          </span>
        </label>
        {e.consent && <p className="text-sm text-destructive">{e.consent}</p>}
      </div>
      <FormStatus state={state} />
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Creando tu tarjeta…" : "Crear mi tarjeta"}
      </Button>
    </form>
  );
}
