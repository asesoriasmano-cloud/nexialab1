"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/form-state";
import { campaignSchema } from "@/lib/campaigns";
import { getCurrentBusiness } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors } from "@/lib/validation/program";

/** Guarda la campaña en el historial. El envío es manual (enlaces wa.me): no se manda nada desde el servidor. */
export async function saveCampaign(_prev: FormState, formData: FormData): Promise<FormState> {
  const business = await getCurrentBusiness();
  if (!business || business.role !== "owner")
    return { error: "Solo el dueño puede guardar campañas." };
  const parsed = campaignSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase
    .from("campaigns")
    .insert({ ...parsed.data, business_id: business.id });
  if (error?.message.includes("prueba_vencida"))
    return { error: "Tu prueba gratis terminó. Elige un plan para guardar campañas." };
  if (error?.message.includes("plan_sin_campanas"))
    return { error: "Las campañas están disponibles en los planes Pro y Plus." };
  if (error) return { error: "No pudimos guardar la campaña. Inténtalo de nuevo." };
  revalidatePath("/app/campanas");
  return { saved: true };
}
