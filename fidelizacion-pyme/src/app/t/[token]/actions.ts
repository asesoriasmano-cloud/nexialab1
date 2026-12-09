"use server";

import { TOKEN_RE } from "@/lib/card";
import { createClient } from "@/lib/supabase/server";

/** Derecho de acceso: devuelve todo lo que el negocio guarda de la persona. */
export async function exportMyData(token: string): Promise<{ json?: string; error?: string }> {
  if (!TOKEN_RE.test(token)) return { error: "Tarjeta inválida." };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("export_card_data", { p_token: token });
  if (error || !data) return { error: "No pudimos preparar tus datos." };
  return { json: JSON.stringify(data, null, 2) };
}

/** Derecho de supresión: borra al cliente, su tarjeta, saldo e historial en este negocio. */
export async function deleteMyData(token: string): Promise<{ ok: boolean; error?: string }> {
  if (!TOKEN_RE.test(token)) return { ok: false, error: "Tarjeta inválida." };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("delete_card_data", { p_token: token });
  if (error || data !== true)
    return { ok: false, error: "No pudimos borrar tus datos. Inténtalo de nuevo." };
  return { ok: true };
}
