"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "../programa/actions";
import { getActiveProgram } from "@/lib/queries";
import { getCurrentBusiness } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors, rewardSchema } from "@/lib/validation/program";

async function ownerContext() {
  const business = await getCurrentBusiness();
  if (!business || business.role !== "owner") return null;
  const program = await getActiveProgram();
  return program ? { business, program } : null;
}

export async function createReward(_prev: FormState, formData: FormData): Promise<FormState> {
  const ctx = await ownerContext();
  if (!ctx) return { error: "Configura primero tu programa." };
  const parsed = rewardSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase
    .from("rewards")
    .insert({ ...parsed.data, business_id: ctx.business.id, program_id: ctx.program.id });
  if (error) return { error: "No pudimos agregar el premio. Inténtalo de nuevo." };
  revalidatePath("/app/premios");
  return { saved: true };
}

export async function updateReward(_prev: FormState, formData: FormData): Promise<FormState> {
  const ctx = await ownerContext();
  if (!ctx) return { error: "Solo el dueño puede editar premios." };
  const id = String(formData.get("id") ?? "");
  const parsed = rewardSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase
    .from("rewards")
    .update({
      name: parsed.data.name,
      cost: parsed.data.cost,
      active: formData.get("active") === "on",
    })
    .eq("id", id);
  if (error) return { error: "No pudimos guardar el premio." };
  revalidatePath("/app/premios");
  return { saved: true };
}

/** Elimina el premio; si ya fue canjeado alguna vez, lo desactiva para conservar el historial. */
export async function deleteReward(_prev: FormState, formData: FormData): Promise<FormState> {
  const ctx = await ownerContext();
  if (!ctx) return { error: "Solo el dueño puede eliminar premios." };
  const id = String(formData.get("id") ?? "");

  const supabase = await createClient();
  const { error } = await supabase.from("rewards").delete().eq("id", id);
  if (error?.code === "23503") {
    await supabase.from("rewards").update({ active: false }).eq("id", id);
    revalidatePath("/app/premios");
    return {
      error: "Ese premio ya fue canjeado, así que lo desactivamos para conservar el historial.",
    };
  }
  if (error) return { error: "No pudimos eliminar el premio." };
  revalidatePath("/app/premios");
  return { saved: true };
}
