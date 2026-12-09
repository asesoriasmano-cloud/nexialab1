"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { UUID_RE } from "@/lib/caja";
import { getCurrentBusiness } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

/** Derecho de supresión desde el panel: borra al cliente con su tarjeta e historial (solo dueño; lo exige RLS). */
export async function deleteCustomer(id: string): Promise<{ error?: string }> {
  const business = await getCurrentBusiness();
  if (!business || business.role !== "owner")
    return { error: "Solo el dueño puede borrar clientes." };
  if (!UUID_RE.test(id)) return { error: "Cliente inválido." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("customers")
    .delete()
    .eq("id", id)
    .eq("business_id", business.id)
    .select("id");
  if (error || !data || data.length === 0)
    return { error: "No pudimos borrar al cliente. Inténtalo de nuevo." };
  revalidatePath("/app/clientes");
  redirect("/app/clientes");
}
