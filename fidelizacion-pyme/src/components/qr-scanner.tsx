"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

// BarcodeDetector aún no está en los tipos de TypeScript (Chrome/Android lo trae; Safari/iOS no).
type Detector = { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> };
type DetectorCtor = new (opts: { formats: string[] }) => Detector;

export function scannerSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "BarcodeDetector" in window &&
    !!navigator.mediaDevices?.getUserMedia
  );
}

/** Abre la cámara trasera y entrega el primer QR que lea. */
export function QrScanner({
  onResult,
  onClose,
}: {
  onResult: (value: string) => void;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string>();

  useEffect(() => {
    let stream: MediaStream | undefined;
    let stopped = false;
    (async () => {
      try {
        const Detector = (window as unknown as { BarcodeDetector: DetectorCtor }).BarcodeDetector;
        const detector = new Detector({ formats: ["qr_code"] });
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });
        const video = videoRef.current!;
        video.srcObject = stream;
        await video.play();
        const tick = async () => {
          if (stopped) return;
          try {
            const found = await detector.detect(video);
            if (found[0]?.rawValue) return onResult(found[0].rawValue);
          } catch {
            /* un cuadro sin QR: seguimos intentando */
          }
          setTimeout(tick, 250);
        };
        tick();
      } catch {
        setError("No pudimos abrir la cámara. Revisa el permiso o escribe el celular.");
      }
    })();
    return () => {
      stopped = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [onResult]);

  return (
    <div
      role="dialog"
      aria-label="Escanear QR"
      className="fixed inset-0 z-50 flex flex-col bg-black/90 p-4"
    >
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-3">
        {error ? (
          <p role="alert" className="text-center text-white">
            {error}
          </p>
        ) : (
          <video
            ref={videoRef}
            playsInline
            muted
            className="aspect-square w-full rounded-xl bg-black object-cover"
          />
        )}
        <p className="text-center text-sm text-white/80">Apunta al QR de la tarjeta del cliente</p>
        <Button variant="outline" className="h-12" onClick={onClose}>
          Cerrar
        </Button>
      </div>
    </div>
  );
}
