import { TOKEN_RE, type CardData } from "@/lib/card";
import { createClient } from "@/lib/supabase/server";

export type PublicBusiness = {
  name: string;
  slug: string;
  brand_color: string;
  logo_url: string | null;
  program: {
    name: string;
    type: "stamps" | "points";
    stamps_goal: number | null;
    min_amount_per_stamp: number | null;
    points_per_1000: number | null;
  };
};

export async function getPublicBusiness(slug: string): Promise<PublicBusiness | null> {
  if (!/^[a-z0-9-]{3,40}$/i.test(slug)) return null;
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_public_business", { p_slug: slug });
  return (data as PublicBusiness | null) ?? null;
}

export async function getCardByToken(token: string): Promise<CardData | null> {
  if (!TOKEN_RE.test(token)) return null;
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_card", { p_token: token });
  return (data as CardData | null) ?? null;
}

/** Texto corto del beneficio para la pantalla de inscripción. */
export function programPitch(p: PublicBusiness["program"]): string {
  if (p.type === "stamps") return `Junta ${p.stamps_goal} sellos y canjea tu premio`;
  return `Suma ${p.points_per_1000} ${p.points_per_1000 === 1 ? "punto" : "puntos"} por cada $1.000 y canjéalos por premios`;
}
