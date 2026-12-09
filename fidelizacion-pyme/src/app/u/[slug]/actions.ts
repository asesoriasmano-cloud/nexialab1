"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { FormState } from "@/lib/form-state";
import { createClient } from "@/lib/supabase/server";
import { enrollErrorMessage, enrollSchema } from "@/lib/validation/customer";
import { fieldErrors } from "@/lib/validation/program";

export async function enroll(
  slug: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = enrollSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createClient();
  const { data: token, error } = await supabase.rpc("enroll_customer", {
    p_slug: slug,
    p_name: parsed.data.name,
    p_phone: parsed.data.phone,
    p_birthday: parsed.data.birthday ?? null,
    p_consent: true,
  });
  if (error || typeof token !== "string") return { error: enrollErrorMessage(error?.message) };

  // Recuerda la tarjeta en este celular: al volver a escanear el QR del local, entra directo.
  (await cookies()).set(`pf_t_${slug}`, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  redirect(`/t/${token}`);
}
