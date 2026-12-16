"use server";

import { createClient } from "@/lib/supabase/server";
import { passwordSchema, signUpErrorMessage } from "@/lib/validation/auth";

export type PasswordState = { error?: string; ok?: boolean } | undefined;

/** Crea o cambia la contraseña de quien ya tiene sesión (p. ej. entró con enlace). */
export async function updatePassword(
  _prev: PasswordState,
  formData: FormData,
): Promise<PasswordState> {
  const password = passwordSchema.safeParse(String(formData.get("password") ?? ""));
  if (!password.success)
    return { error: password.error.issues[0]?.message ?? "Contraseña inválida." };
  if (password.data !== String(formData.get("confirm") ?? ""))
    return { error: "Las contraseñas no coinciden." };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: password.data });
  if (error) return { error: signUpErrorMessage(error) };
  return { ok: true };
}
