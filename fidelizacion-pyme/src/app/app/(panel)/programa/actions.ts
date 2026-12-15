"use server";

import { revalidatePath } from "next/cache";
import { getCurrentBusiness } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import {
  brandingSchema,
  fieldErrors,
  programErrorMessage,
  programSchema,
} from "@/lib/validation/program";

export type FormState =
  { error?: string; fieldErrors?: Record<string, string>; saved?: boolean } | undefined;

async function ownerBusiness() {
  const business = await getCurrentBusiness();
  if (!business || business.role !== "owner") return null;
  return business;
}

export async function saveProgram(_prev: FormState, formData: FormData): Promise<FormState> {
  const business = await ownerBusiness();
  if (!business) return { error: "Solo el dueño puede editar el programa." };

  const parsed = programSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const p = parsed.data;

  const row =
    p.type === "stamps"
      ? {
          type: p.type,
          name: p.name,
          cooldown_minutes: p.cooldown_minutes,
          show_amounts: p.show_amounts,
          stamps_goal: p.stamps_goal,
          min_amount_per_stamp: p.min_amount_per_stamp,
          points_per_1000: null,
          points_expire_months: null,
        }
      : {
          type: p.type,
          name: p.name,
          cooldown_minutes: p.cooldown_minutes,
          show_amounts: p.show_amounts,
          stamps_goal: null,
          min_amount_per_stamp: 0,
          points_per_1000: p.points_per_1000,
          points_expire_months: p.points_expire_months ?? null,
        };

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("programs")
    .select("id")
    .eq("active", true)
    .maybeSingle();
  const { error } = existing
    ? await supabase.from("programs").update(row).eq("id", existing.id)
    : await supabase.from("programs").insert({ ...row, business_id: business.id });

  if (error)
    return {
      error: programErrorMessage(
        error.message,
        "No pudimos guardar el programa. Inténtalo de nuevo.",
      ),
    };
  revalidatePath("/app", "layout");
  return { saved: true };
}

export async function saveBranding(_prev: FormState, formData: FormData): Promise<FormState> {
  const business = await ownerBusiness();
  if (!business) return { error: "Solo el dueño puede editar la marca." };

  const parsed = brandingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase
    .from("businesses")
    .update({
      name: parsed.data.business_name,
      brand_color: parsed.data.brand_color,
      logo_url: parsed.data.logo_url,
    })
    .eq("id", business.id);
  if (error) return { error: "No pudimos guardar la marca. Inténtalo de nuevo." };
  revalidatePath("/app", "layout");
  return { saved: true };
}
