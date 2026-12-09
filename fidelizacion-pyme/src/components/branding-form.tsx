"use client";

import { useActionState, useState } from "react";
import { saveBranding, type FormState } from "@/app/app/(panel)/programa/actions";
import { Field, FormStatus } from "@/components/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { BusinessBranding } from "@/lib/queries";

export function BrandingForm({ branding }: { branding: BusinessBranding }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveBranding, undefined);
  const [color, setColor] = useState(branding.brand_color);
  const e = state?.fieldErrors ?? {};

  return (
    <form action={action} className="space-y-4">
      <Field id="business_name" label="Nombre del negocio" error={e.business_name}>
        <Input id="business_name" name="business_name" defaultValue={branding.name} required />
      </Field>
      <Field id="brand_color" label="Color de marca" error={e.brand_color}>
        <div className="flex items-center gap-3">
          <Input
            id="brand_color"
            name="brand_color"
            type="color"
            value={color}
            onChange={(ev) => setColor(ev.target.value)}
            className="h-11 w-20 p-1"
          />
          <span className="text-sm text-muted-foreground">{color.toUpperCase()}</span>
        </div>
      </Field>
      <Field
        id="logo_url"
        label="Logo (enlace https)"
        // TODO(decisión): subir el logo a Supabase Storage en vez de pegar un enlace.
        hint="Opcional. Por ahora pega el enlace de una imagen que ya tengas en línea."
        error={e.logo_url}
      >
        <Input
          id="logo_url"
          name="logo_url"
          type="url"
          defaultValue={branding.logo_url ?? ""}
          placeholder="https://…/logo.png"
        />
      </Field>
      <FormStatus state={state} />
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Guardando…" : "Guardar marca"}
      </Button>
    </form>
  );
}
