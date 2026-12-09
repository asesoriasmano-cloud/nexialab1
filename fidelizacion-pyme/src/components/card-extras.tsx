"use client";

import { useEffect, useState } from "react";
import { deleteMyData, exportMyData } from "@/app/t/[token]/actions";
import { Button } from "@/components/ui/button";

type InstallEvent = Event & { prompt: () => Promise<void> };

export function RegisterServiceWorker() {
  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}

export function InstallButton() {
  const [evt, setEvt] = useState<InstallEvent | null>(null);
  const [standalone, setStandalone] = useState(false);
  const [ios, setIos] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    setStandalone(window.matchMedia("(display-mode: standalone)").matches);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvt(e as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (standalone) return null;
  return (
    <div className="space-y-2">
      <Button
        variant="outline"
        className="w-full"
        onClick={() => (evt ? evt.prompt() : setShowHelp((v) => !v))}
      >
        Agregar a pantalla de inicio
      </Button>
      {showHelp && (
        <p role="note" className="text-sm text-muted-foreground">
          {ios
            ? "Toca el botón Compartir de Safari y elige «Agregar a inicio»."
            : "Abre el menú del navegador (⋮) y elige «Agregar a pantalla de inicio» o «Instalar app»."}
        </p>
      )}
    </div>
  );
}

export function PrivacyActions({ token, onDeleted }: { token: string; onDeleted: () => void }) {
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string>();

  async function download() {
    setBusy(true);
    setError(undefined);
    const r = await exportMyData(token);
    setBusy(false);
    if (!r.json) return setError(r.error);
    const url = URL.createObjectURL(new Blob([r.json], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "mis-datos.json" });
    a.click();
    URL.revokeObjectURL(url);
  }

  async function remove() {
    setBusy(true);
    setError(undefined);
    const r = await deleteMyData(token);
    setBusy(false);
    if (!r.ok) return setError(r.error);
    onDeleted();
  }

  return (
    <details className="rounded-lg border p-3 text-sm">
      <summary className="cursor-pointer font-medium">Mis datos</summary>
      <div className="mt-3 space-y-2">
        <Button variant="outline" size="sm" className="w-full" onClick={download} disabled={busy}>
          Descargar mis datos
        </Button>
        {!confirming ? (
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-destructive"
            onClick={() => setConfirming(true)}
          >
            Borrar mis datos
          </Button>
        ) : (
          <div className="space-y-2 rounded-md bg-destructive/10 p-2">
            <p>Se borrarán tu tarjeta, tus sellos o puntos y tu historial. No se puede deshacer.</p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => setConfirming(false)}
                disabled={busy}
              >
                Cancelar
              </Button>
              <Button
                size="sm"
                className="flex-1 bg-destructive text-white hover:bg-destructive/90"
                onClick={remove}
                disabled={busy}
              >
                Sí, borrar todo
              </Button>
            </div>
          </div>
        )}
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
      </div>
    </details>
  );
}
