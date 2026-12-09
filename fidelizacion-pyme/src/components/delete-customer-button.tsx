"use client";

import { useState, useTransition } from "react";
import { deleteCustomer } from "@/app/app/(panel)/clientes/actions";
import { Button } from "@/components/ui/button";

export function DeleteCustomerButton({ id, name }: { id: string; name: string }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  if (!confirming)
    return (
      <Button
        variant="outline"
        className="w-full text-destructive"
        onClick={() => setConfirming(true)}
      >
        Borrar sus datos
      </Button>
    );
  return (
    <div className="space-y-2 rounded-lg border border-destructive/40 p-3">
      <p>
        Se borrarán <strong>{name}</strong>, su tarjeta, su saldo y todo su historial. No se puede
        deshacer.
      </p>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => setConfirming(false)}
          disabled={pending}
        >
          Cancelar
        </Button>
        <Button
          variant="destructive"
          className="flex-1"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const res = await deleteCustomer(id);
              if (res?.error) setError(res.error);
            })
          }
        >
          {pending ? "Borrando…" : "Sí, borrar"}
        </Button>
      </div>
    </div>
  );
}
