"use client";

import { useActionState, useState } from "react";
import { saveCampaign } from "@/app/app/(panel)/campanas/actions";
import { Field, FormStatus } from "@/components/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { renderMessage, waLink, type Segment, type SegmentCustomer } from "@/lib/campaigns";
import type { FormState } from "@/lib/form-state";
import { formatPhoneCL } from "@/lib/format";

export function CampaignComposer({
  segment,
  segmentLabel,
  initialMessage,
  businessName,
  customers,
}: {
  segment: Segment;
  segmentLabel: string;
  initialMessage: string;
  businessName: string;
  customers: SegmentCustomer[];
}) {
  const [message, setMessage] = useState(initialMessage);
  const [state, action, pending] = useActionState<FormState, FormData>(saveCampaign, undefined);
  const e = state?.fieldErrors ?? {};

  return (
    <div className="space-y-4">
      <Field
        id="message"
        label="Mensaje"
        hint="Usa {nombre} y {negocio}: se reemplazan por cada cliente. Solo escríbeles a quienes aceptaron recibir mensajes."
        error={e.message}
      >
        <textarea
          id="message"
          value={message}
          onChange={(ev) => setMessage(ev.target.value)}
          rows={4}
          maxLength={500}
          className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
        />
      </Field>

      <form action={action} className="flex flex-wrap items-end gap-2">
        <input type="hidden" name="segment" value={segment} />
        <input type="hidden" name="message" value={message} />
        <div className="min-w-48 flex-1">
          <Field id="name" label="Guardar en el historial como" error={e.name}>
            <Input id="name" name="name" defaultValue={segmentLabel} required />
          </Field>
        </div>
        <Button type="submit" variant="outline" disabled={pending}>
          {pending ? "Guardando…" : "Guardar campaña"}
        </Button>
      </form>
      <FormStatus state={state} />

      <h3 className="text-sm font-medium">
        {customers.length} {customers.length === 1 ? "cliente" : "clientes"} en este segmento
      </h3>
      {customers.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nadie cumple este segmento por ahora.</p>
      ) : (
        <ul className="divide-y rounded-lg border">
          {customers.map((c) => {
            const link = waLink(c.phone, renderMessage(message, c.name, businessName));
            return (
              <li
                key={c.customer_id}
                className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
              >
                <span>
                  {c.name}
                  <span className="ml-2 text-muted-foreground">{formatPhoneCL(c.phone)}</span>
                </span>
                {link ? (
                  <a
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Enviar WhatsApp a ${c.name}`}
                    className="rounded-full border px-3 py-1 hover:bg-muted"
                  >
                    WhatsApp
                  </a>
                ) : (
                  <span className="text-xs text-muted-foreground">Celular no válido</span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
