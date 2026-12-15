import { createClient } from "@/lib/supabase/server";

export type Program = {
  id: string;
  business_id: string;
  type: "stamps" | "points";
  name: string;
  stamps_goal: number | null;
  min_amount_per_stamp: number | null;
  points_per_1000: number | null;
  cooldown_minutes: number;
  points_expire_months: number | null;
  show_amounts: boolean;
  active: boolean;
};

export type Reward = {
  id: string;
  program_id: string;
  name: string;
  cost: number;
  active: boolean;
};

export type BusinessBranding = {
  id: string;
  name: string;
  slug: string;
  brand_color: string;
  logo_url: string | null;
};

export async function getActiveProgram(): Promise<Program | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("programs")
    .select("*")
    .eq("active", true)
    .limit(1)
    .maybeSingle();
  return (data as Program | null) ?? null;
}

export async function hasCards(programId: string): Promise<boolean> {
  const supabase = await createClient();
  const { count } = await supabase
    .from("cards")
    .select("id", { count: "exact", head: true })
    .eq("program_id", programId);
  return (count ?? 0) > 0;
}

export async function getRewards(programId: string): Promise<Reward[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("rewards")
    .select("id, program_id, name, cost, active")
    .eq("program_id", programId)
    .order("cost", { ascending: true });
  return (data as Reward[] | null) ?? [];
}

export async function getBranding(businessId: string): Promise<BusinessBranding | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("businesses")
    .select("id, name, slug, brand_color, logo_url")
    .eq("id", businessId)
    .maybeSingle();
  return (data as BusinessBranding | null) ?? null;
}
