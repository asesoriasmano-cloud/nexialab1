"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/form-state";
import { getCurrentBusiness } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors } from "@/lib/validation/program";
import { inviteSchema, pinSchema, teamErrorMessage } from "@/lib/validation/team";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Define o cambia MI PIN de caja (cualquier miembro, no solo el dueño). */
export async function setMyPin(_prev: FormState, formData: FormData): Promise<FormState> {
  const business = await getCurrentBusiness();
  if (!business) return { error: "No encontramos tu negocio." };
  const parsed = pinSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_pin", {
    p_business: business.id,
    p_pin: parsed.data.pin,
  });
  if (error) return { error: teamErrorMessage(error.message) };
  revalidatePath("/app/equipo");
  return { saved: true };
}

export async function inviteStaff(_prev: FormState, formData: FormData): Promise<FormState> {
  const business = await getCurrentBusiness();
  if (!business || business.role !== "owner") return { error: "Solo el dueño puede invitar." };
  const parsed = inviteSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.rpc("invite_staff", {
    p_business: business.id,
    p_email: parsed.data.email,
  });
  if (error) return { error: teamErrorMessage(error.message) };
  // TODO(decisión): enviar el correo de invitación; por ahora la persona entra con ese correo y queda unida sola.
  revalidatePath("/app/equipo");
  return { saved: true };
}

export async function revokeInvitation(formData: FormData): Promise<void> {
  const business = await getCurrentBusiness();
  const id = String(formData.get("id") ?? "");
  if (!business || business.role !== "owner" || !UUID_RE.test(id)) return;
  const supabase = await createClient();
  await supabase.from("invitations").delete().eq("id", id).eq("business_id", business.id);
  revalidatePath("/app/equipo");
}

export async function removeMember(formData: FormData): Promise<void> {
  const business = await getCurrentBusiness();
  const id = String(formData.get("id") ?? "");
  if (!business || business.role !== "owner" || !UUID_RE.test(id)) return;
  const supabase = await createClient();
  // Solo staff: el trigger `memberships_keep_owner` protege además al último dueño.
  await supabase
    .from("memberships")
    .delete()
    .eq("id", id)
    .eq("business_id", business.id)
    .eq("role", "staff");
  revalidatePath("/app/equipo");
}
