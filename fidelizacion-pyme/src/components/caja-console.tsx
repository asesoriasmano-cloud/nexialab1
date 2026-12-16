"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  earn,
  lockCaja,
  recoveryLink,
  redeem,
  searchCard,
  voidOperation,
} from "@/app/caja/actions";
import { QrScanner, scannerSupported } from "@/components/qr-scanner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  amountRequired,
  earnLabel,
  formatWait,
  minAmountHint,
  successMessage,
  VOID_REASONS,
  type CajaCard,
  type CajaResult,
  type RecoveryResult,
} from "@/lib/caja";
import { formatPhoneCL } from "@/lib/format";
import { cn } from "@/lib/utils";

type Message = { kind: "ok" | "error"; text: string };

export function CajaConsole(props: {
  businessName: string;
  signupUrl: string;
  signupQrSvg: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [card, setCard] = useState<CajaCard | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message>();
  const [scanning, setScanning] = useState(false);
  const [voiding, setVoiding] = useState(false);
  const [reason, setReason] = useState("");
  const [recovery, setRecovery] = useState<RecoveryResult>();
  const [copied, setCopied] = useState(false);
  const [cooldownEnd, setCooldownEnd] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  // Cuenta regresiva del antifraude (la regla real la aplica la base de datos).
  useEffect(() => {
    if (cooldownEnd <= Date.now()) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [cooldownEnd]);
  const cooldownLeft = Math.max(0, Math.ceil((cooldownEnd - now) / 1000));

  const apply = useCallback(
    (r: CajaResult, success: boolean) => {
      if (r.locked) return router.refresh(); // la sesión de caja venció: vuelve a pedir el PIN
      if (r.error) return setMessage({ kind: "error", text: r.error });
      if (r.notFound) {
        setCard(null);
        return setNotFound(true);
      }
      if (r.card) {
        setNotFound(false);
        setCard(r.card);
        setNow(Date.now());
        setCooldownEnd(Date.now() + r.card.cooldown_remaining_seconds * 1000);
        if (success) setMessage({ kind: "ok", text: successMessage(r.card) });
      }
    },
    [router],
  );

  async function run(fn: () => Promise<CajaResult>, success: boolean) {
    setBusy(true);
    setMessage(undefined);
    const r = await fn();
    setBusy(false);
    apply(r, success);
    return r;
  }

  const search = (q: string) => {
    setAmount("");
    setVoiding(false);
    setRecovery(undefined);
    setNotFound(false);
    setCard(null);
    return run(() => searchCard(q), false);
  };

  const handleScan = useCallback((value: string) => {
    setScanning(false);
    setQuery(value);
    void search(value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function startRecovery(cardId: string) {
    setBusy(true);
    setMessage(undefined);
    setCopied(false);
    const r = await recoveryLink(cardId);
    setBusy(false);
    if (r.locked) return router.refresh();
    if (r.error) return setMessage({ kind: "error", text: r.error });
    setRecovery(r);
  }

  async function copyRecovery(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setMessage({ kind: "error", text: "No pudimos copiar el enlace. Usa WhatsApp." });
    }
  }

  const needsAmount = card ? amountRequired(card.program) : false;
  const amountValue = amount.trim() === "" ? null : Number(amount.replace(/\D/g, ""));
  const canEarn =
    !!card &&
    !busy &&
    cooldownLeft === 0 &&
    (!needsAmount || (amountValue !== null && amountValue > 0));
  const goal = card?.program.type === "stamps" ? card.program.stamps_goal : null;

  return (
    <div className="mx-auto min-h-dvh max-w-md space-y-4 p-4">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground">Modo caja</p>
          <h1 className="text-lg font-semibold">{props.businessName}</h1>
        </div>
        <form action={lockCaja}>
          <Button type="submit" variant="outline" size="sm">
            Bloquear
          </Button>
        </form>
      </header>

      <section className="space-y-2">
        <label htmlFor="q" className="text-sm text-muted-foreground">
          Celular del cliente
        </label>
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            void search(query);
          }}
        >
          <Input
            id="q"
            type="tel"
            inputMode="tel"
            autoComplete="off"
            placeholder="+56 9 …"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-12 text-base"
          />
          <Button type="submit" className="h-12 w-full text-base" disabled={busy}>
            Buscar
          </Button>
        </form>
        {scannerSupported() && (
          <Button
            type="button"
            variant="outline"
            className="h-12 w-full"
            onClick={() => setScanning(true)}
          >
            📷 Escanear QR
          </Button>
        )}
      </section>

      {message && (
        <p
          role={message.kind === "error" ? "alert" : "status"}
          className={cn(
            "rounded-lg px-3 py-2 text-sm",
            message.kind === "error"
              ? "bg-destructive/10 text-destructive"
              : "bg-primary/10 text-primary",
          )}
        >
          {message.text}
        </p>
      )}

      {notFound && (
        <section className="space-y-3 rounded-2xl bg-card p-5 text-center shadow-md shadow-foreground/5 ring-1 ring-foreground/10">
          <p className="font-medium">No encontramos a ese cliente</p>
          <p className="text-sm text-muted-foreground">
            Pídele que escanee este código para inscribirse y aceptar el programa.
          </p>
          <div
            role="img"
            aria-label="QR de inscripción"
            className="mx-auto w-48 rounded-lg border bg-white p-2"
            dangerouslySetInnerHTML={{ __html: props.signupQrSvg }}
          />
          <p className="break-all text-xs text-muted-foreground">{props.signupUrl}</p>
          {/* TODO(decisión): alta asistida desde caja (requiere definir cómo queda registrado el consentimiento). */}
        </section>
      )}

      {card && (
        <section
          aria-label="Cliente"
          className="space-y-4 rounded-2xl bg-card p-5 shadow-md shadow-foreground/5 ring-1 ring-foreground/10"
        >
          <div>
            <p className="text-lg font-semibold">{card.customer}</p>
            <p className="text-sm text-muted-foreground">{formatPhoneCL(card.phone)}</p>
          </div>

          <div className="space-y-1.5">
            <p className="text-sm">
              <strong>{goal ? `${card.balance}/${goal} sellos` : `${card.balance} puntos`}</strong>
            </p>
            <div className="h-2.5 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full bg-primary"
                style={{
                  width: `${goal ? Math.min(100, Math.round((card.balance / goal) * 100)) : card.rewards.length ? Math.min(100, Math.round((card.balance / Math.max(...card.rewards.map((r) => r.cost))) * 100)) : 0}%`,
                }}
              />
            </div>
          </div>

          <div className="space-y-2">
            {(needsAmount || card.program.type === "stamps") && (
              <div className="space-y-1">
                <label htmlFor="amount" className="text-sm text-muted-foreground">
                  {needsAmount ? "Monto de la compra" : "Monto de la compra (opcional)"}
                </label>
                <Input
                  id="amount"
                  type="text"
                  inputMode="numeric"
                  placeholder="$ 3.500"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="h-12 text-base"
                />
                {minAmountHint(card.program) && (
                  <p className="text-xs text-muted-foreground">{minAmountHint(card.program)}</p>
                )}
              </div>
            )}
            <Button
              className="h-14 w-full text-lg"
              disabled={!canEarn}
              onClick={() =>
                run(() => earn(card.card_id, amountValue), true).then(() => setAmount(""))
              }
            >
              {cooldownLeft > 0
                ? `Podrá sumar en ${formatWait(cooldownLeft)}`
                : earnLabel(card.program)}
            </Button>
          </div>

          {card.rewards.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-sm font-medium">Premios</h2>
              {card.rewards.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-2 rounded-lg border p-2.5"
                >
                  <div className="text-sm">
                    <p>🎁 {r.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {r.cost} {card.program.type === "stamps" ? "sellos" : "puntos"}
                      {!r.affordable && ` · faltan ${r.cost - card.balance}`}
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    disabled={!r.affordable || busy}
                    onClick={() => run(() => redeem(card.card_id, r.id), true)}
                    aria-label={`Canjear ${r.name}`}
                  >
                    Canjear
                  </Button>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2">
            {!recovery ? (
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-muted-foreground"
                disabled={busy}
                onClick={() => startRecovery(card.card_id)}
              >
                ¿Cambió de celular? Enviar su tarjeta
              </Button>
            ) : (
              <div className="space-y-2 rounded-lg bg-muted/50 p-3">
                <p className="text-sm font-medium">Enviar tarjeta al celular registrado</p>
                <p className="text-xs text-muted-foreground">
                  Se envía solo a {formatPhoneCL(recovery.phone ?? card.phone)}. Pídele que abra el
                  enlace en su celular nuevo.
                </p>
                <div className="flex gap-2">
                  {recovery.whatsapp && (
                    <a
                      href={recovery.whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground"
                    >
                      Abrir WhatsApp
                    </a>
                  )}
                  {recovery.url && (
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => copyRecovery(recovery.url!)}
                    >
                      {copied ? "Copiado ✔" : "Copiar enlace"}
                    </Button>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  onClick={() => setRecovery(undefined)}
                >
                  Cerrar
                </Button>
              </div>
            )}
          </div>

          {card.last_transaction?.voidable && !voiding && (
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-muted-foreground"
              onClick={() => setVoiding(true)}
            >
              Anular última operación
            </Button>
          )}
          {voiding && card.last_transaction && (
            <div className="space-y-2 rounded-lg bg-muted/50 p-3">
              <p className="text-sm font-medium">¿Por qué la anulas?</p>
              <div className="flex flex-wrap gap-1.5">
                {VOID_REASONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setReason(r)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs",
                      reason === r && "border-primary bg-primary text-primary-foreground",
                    )}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <Input
                aria-label="Motivo"
                placeholder="Motivo (mínimo 3 letras)"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => setVoiding(false)}>
                  Cancelar
                </Button>
                <Button
                  className="flex-1"
                  disabled={busy || reason.trim().length < 3}
                  onClick={() =>
                    run(() => voidOperation(card.last_transaction!.id, reason), true).then((r) => {
                      if (r.card) {
                        setVoiding(false);
                        setReason("");
                      }
                    })
                  }
                >
                  Confirmar anulación
                </Button>
              </div>
            </div>
          )}
        </section>
      )}

      {scanning && <QrScanner onResult={handleScan} onClose={() => setScanning(false)} />}
    </div>
  );
}
