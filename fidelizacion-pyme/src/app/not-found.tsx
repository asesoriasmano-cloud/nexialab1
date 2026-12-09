import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-xl font-semibold">No encontramos esta página</h1>
      <p className="text-sm text-muted-foreground">
        El enlace puede estar incompleto o el programa ya no está disponible. Si escaneaste un QR,
        pídele ayuda a quien te atiende.
      </p>
      <Link href="/" className="text-sm underline">
        Ir al inicio
      </Link>
    </main>
  );
}
