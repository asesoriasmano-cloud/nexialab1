import { Button } from "@/components/ui/button";

// Placeholder de H0. La landing de venta es parte de H6 (SPEC §10).
export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">PuntoFiel</h1>
      <p className="text-muted-foreground">
        Programa de fidelización para tu negocio. Estamos construyendo la primera versión.
      </p>
      <Button disabled>Próximamente</Button>
    </main>
  );
}
