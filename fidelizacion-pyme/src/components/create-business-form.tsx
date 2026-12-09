"use client";

import { useActionState, useState } from "react";
import { createBusiness, type CreateBusinessState } from "@/app/app/nuevo/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { slugify } from "@/lib/validation/business";

export function CreateBusinessForm() {
  const [state, action, pending] = useActionState<CreateBusinessState, FormData>(
    createBusiness,
    undefined,
  );
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="name">Nombre de tu negocio</Label>
        <Input
          id="name"
          name="name"
          placeholder="Ej: Café Peñuelas"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (!slugTouched) setSlug(slugify(e.target.value));
          }}
          required
        />
        {state?.fieldErrors?.name && (
          <p className="text-sm text-destructive">{state.fieldErrors.name}</p>
        )}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="slug">Enlace de inscripción</Label>
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <span>/u/</span>
          <Input
            id="slug"
            name="slug"
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            placeholder="cafe-penuelas"
            required
          />
        </div>
        {state?.fieldErrors?.slug && (
          <p className="text-sm text-destructive">{state.fieldErrors.slug}</p>
        )}
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Creando…" : "Crear mi negocio"}
      </Button>
    </form>
  );
}
