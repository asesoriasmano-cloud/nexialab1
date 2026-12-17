import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type CurrentBusiness = {
  id: string;
  name: string;
  slug: string;
  plan: "trial" | "pro" | "plus";
  role: "owner" | "staff";
};

/** Usuario autenticado o redirección a /login. */
export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return user;
}

/**
 * Negocio del usuario (el primero por ahora; el selector multi-negocio queda fuera del MVP).
 * Devuelve null si todavía no tiene ninguno.
 */
export async function getCurrentBusiness(): Promise<CurrentBusiness | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("memberships")
    .select("role, businesses(id, name, slug, plan)")
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  const b = Array.isArray(data.businesses) ? data.businesses[0] : data.businesses;
  if (!b) return null;
  return { ...(b as Omit<CurrentBusiness, "role">), role: data.role as CurrentBusiness["role"] };
}
