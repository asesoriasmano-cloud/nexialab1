"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  cajaErrorMessage,
  UUID_RE,
  unlockErrorMessage,
  type CajaCard,
  type CajaResult,
} from "@/lib/caja";
import { cajaCookie } from "@/lib/caja-session";
import { getCurrentBusiness } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export type PinState = { error?: string } | undefined;

async function context() {
  const business = await getCurrentBusiness();
  if (!business) return null;
  const session = (await cookies()).get(cajaCookie(business.id))?.value;
  return { business, session };
}

type RpcError = { message: string; details?: string | null } | null;
function toResult(data: unknown, error: RpcError): CajaResult {
  if (error?.message === "sesion_caja_invalida")
    return { locked: true, error: cajaErrorMessage(error.message) };
  if (error) return { error: cajaErrorMessage(error.message, error.details) };
  return { card: data as CajaCard };
}

export async function unlockCaja(_prev: PinState, formData: FormData): Promise<PinState> {
  const pin = String(formData.get("pin") ?? "");
  if (!/^\d{4}$/.test(pin)) return { error: "El PIN son 4 números." };
  const ctx = await context();
  if (!ctx) return { error: "Tu sesión expiró. Ingresa de nuevo." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("unlock_caja", {
    p_business: ctx.business.id,
    p_pin: pin,
  });
  if (error) return { error: "No pudimos abrir la caja. Inténtalo de nuevo." };
  const r = data as {
    ok: boolean;
    session?: string;
    error?: string;
    attempts_left?: number;
    retry_after_seconds?: number;
  };
  if (!r.ok || !r.session) return { error: unlockErrorMessage(r) };

  (await cookies()).set(cajaCookie(ctx.business.id), r.session, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/caja",
    maxAge: 60 * 60 * 8, // igual que la sesión en la base de datos
  });
  redirect("/caja");
}

export async function lockCaja() {
  const ctx = await context();
  if (ctx?.session && UUID_RE.test(ctx.session)) {
    const supabase = await createClient();
    await supabase.rpc("lock_caja", { p_session: ctx.session });
  }
  if (ctx) (await cookies()).delete({ name: cajaCookie(ctx.business.id), path: "/caja" });
  redirect("/caja");
}

export async function searchCard(query: string): Promise<CajaResult> {
  const ctx = await context();
  if (!ctx?.session || !UUID_RE.test(ctx.session)) return { locked: true };
  const q = String(query ?? "")
    .trim()
    .slice(0, 200);
  if (q.length < 8) return { error: "Escribe el celular completo del cliente." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("find_card", {
    p_session: ctx.session,
    p_business: ctx.business.id,
    p_query: q,
  });
  if (!error && data === null) return { notFound: true };
  return toResult(data, error);
}

export async function earn(cardId: string, amountClp: number | null): Promise<CajaResult> {
  const ctx = await context();
  if (!ctx?.session || !UUID_RE.test(ctx.session)) return { locked: true };
  if (!UUID_RE.test(cardId)) return { error: cajaErrorMessage("tarjeta_no_encontrada") };
  if (amountClp !== null && (!Number.isInteger(amountClp) || amountClp < 0))
    return { error: cajaErrorMessage("monto_invalido") };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("add_transaction", {
    p_session: ctx.session,
    p_card: cardId,
    p_amount_clp: amountClp,
  });
  return toResult(data, error);
}

export async function redeem(cardId: string, rewardId: string): Promise<CajaResult> {
  const ctx = await context();
  if (!ctx?.session || !UUID_RE.test(ctx.session)) return { locked: true };
  if (!UUID_RE.test(cardId) || !UUID_RE.test(rewardId))
    return { error: cajaErrorMessage("premio_invalido") };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("redeem_reward", {
    p_session: ctx.session,
    p_card: cardId,
    p_reward: rewardId,
  });
  return toResult(data, error);
}

export async function voidOperation(txId: string, reason: string): Promise<CajaResult> {
  const ctx = await context();
  if (!ctx?.session || !UUID_RE.test(ctx.session)) return { locked: true };
  if (!UUID_RE.test(txId)) return { error: cajaErrorMessage("transaccion_no_encontrada") };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("void_transaction", {
    p_session: ctx.session,
    p_tx: txId,
    p_reason: String(reason ?? "").slice(0, 200),
  });
  return toResult(data, error);
}
