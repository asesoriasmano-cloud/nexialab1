import { z } from "zod";

// Variables públicas (se inyectan en build). `service_role` jamás va aquí.
const publicEnv = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  NEXT_PUBLIC_SITE_URL: z.string().url().default("http://localhost:3000"),
});

export type PublicEnv = z.infer<typeof publicEnv>;

export function getPublicEnv(): PublicEnv {
  // Next solo reemplaza accesos estáticos a process.env.NEXT_PUBLIC_*
  const parsed = publicEnv.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  });
  if (!parsed.success) {
    throw new Error(
      "Faltan variables de entorno de Supabase. Copia .env.example a .env.local.\n" +
        parsed.error.issues.map((i) => `- ${i.path.join(".")}: ${i.message}`).join("\n"),
    );
  }
  return parsed.data;
}
