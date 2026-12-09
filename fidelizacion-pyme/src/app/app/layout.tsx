import { requireUser } from "@/lib/session";

// Guardia: todo /app exige sesión (el middleware ya redirige; esto es defensa en profundidad).
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return children;
}
