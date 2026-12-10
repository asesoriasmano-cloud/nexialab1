"use client";

import { useQuery } from "@tanstack/react-query";
import { useState, type CSSProperties } from "react";
import { InstallButton, PrivacyActions, RegisterServiceWorker } from "@/components/card-extras";
import {
  nextReward,
  progressPercent,
  rewardStatus,
  stampGrid,
  unitName,
  type CardData,
} from "@/lib/card";
import { cn } from "@/lib/utils";

async function fetchCard(token: string): Promise<CardData> {
  const res = await fetch(`/t/${token}/data`, { cache: "no-store" });
  if (!res.ok) throw new Error("no_encontrada");
  return res.json();
}

export function CardView({
  token,
  initial,
  qrSvg,
}: {
  token: string;
  initial: CardData;
  qrSvg: string;
}) {
  const [deleted, setDeleted] = useState(false);
  // Se actualiza sola: sondeo cada 10 s y al volver a la app o recuperar la señal.
  const { data = initial } = useQuery({
    queryKey: ["card", token],
    queryFn: () => fetchCard(token),
    initialData: initial,
    staleTime: 0, // siempre al día: al volver a la app debe refrescar aunque hayan pasado pocos segundos
    refetchInterval: 10_000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    enabled: !deleted,
  });

  if (deleted)
    return (
      <div className="p-6 text-center" role="status">
        <p className="font-medium">Listo, borramos tus datos.</p>
        <p className="mt-1 text-sm text-muted-foreground">Ya puedes cerrar esta página.</p>
      </div>
    );

  const { program, balance, rewards } = data;
  const unit = unitName(program.type, balance);
  const next = nextReward(balance, rewards);
  const grid =
    program.type === "stamps" && program.stamps_goal
      ? stampGrid(balance, program.stamps_goal)
      : null;

  return (
    <div style={{ "--primary": data.business.color } as CSSProperties}>
      <RegisterServiceWorker />
      <header className="bg-primary px-5 pb-7 pt-8 text-primary-foreground">
        <p className="text-sm opacity-90">Hola, {data.customer.split(" ")[0]} 👋</p>
        <h1 className="text-2xl font-semibold">{data.business.name}</h1>
        <p className="text-xs opacity-90">{program.name}</p>
      </header>

      <div className="space-y-5 p-5">
        <section aria-label="Tu progreso" className="space-y-3">
          {grid ? (
            <>
              <p>
                <strong>
                  {balance} {unit}
                </strong>{" "}
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                  {grid.complete ? "¡Premio listo!" : `Te faltan ${grid.missing}`}
                </span>
              </p>
              <ul
                className="grid grid-cols-4 gap-2.5"
                aria-label={`${grid.filled} de ${grid.goal} sellos`}
              >
                {Array.from({ length: grid.goal }, (_, i) => (
                  <li
                    key={i}
                    className={cn(
                      "grid aspect-square place-items-center rounded-full border-2 text-lg",
                      i < grid.filled
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-dashed border-muted-foreground/40 text-muted-foreground/60",
                    )}
                  >
                    {i < grid.filled ? "☕" : i + 1}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-3xl font-semibold">
              {balance} <span className="text-base font-normal text-muted-foreground">{unit}</span>
            </p>
          )}
          <div
            role="progressbar"
            aria-label="Avance hacia tu próximo premio"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPercent(balance, rewards)}
            className="h-2.5 overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${progressPercent(balance, rewards)}%` }}
            />
          </div>
          {next && (
            <p className="text-sm text-muted-foreground">
              Te faltan {next.missing} {unitName(program.type, next.missing)} para «{next.name}».
            </p>
          )}
        </section>

        <section aria-label="Tu código" className="text-center">
          <div
            role="img"
            aria-label="Tu código QR personal"
            className="mx-auto w-44 rounded-lg border bg-white p-2"
            dangerouslySetInnerHTML={{ __html: qrSvg }}
          />
          <p className="mt-2 text-sm text-muted-foreground">Muestra este código en caja</p>
        </section>

        {rewards.length > 0 && (
          <section aria-label="Premios">
            <h2 className="mb-1 text-sm font-medium">Premios</h2>
            <ul>
              {rewards.map((r) => {
                const s = rewardStatus(balance, r.cost);
                return (
                  <li
                    key={r.id}
                    className="flex items-center justify-between gap-2 border-b py-2.5 text-sm"
                  >
                    <span>🎁 {r.name}</span>
                    <span
                      className={cn(
                        "whitespace-nowrap rounded-full px-2 py-0.5 text-xs",
                        s.ready
                          ? "bg-primary text-primary-foreground"
                          : "bg-primary/10 text-primary",
                      )}
                    >
                      {s.ready
                        ? "¡Canjéalo en caja!"
                        : `${r.cost} ${unitName(program.type, r.cost)}`}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <InstallButton />
        <PrivacyActions token={token} onDeleted={() => setDeleted(true)} />
      </div>
    </div>
  );
}
