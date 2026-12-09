"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { businessErrorMessage, createBusinessSchema } from "@/lib/validation/business";

export type CreateBusinessState =
  { error?: string; fieldErrors?: { name?: string; slug?: string } } | undefined;

export async function createBusiness(
  _prev: CreateBusinessState,
  formData: FormData,
): Promise<CreateBusinessState> {
  const parsed = createBusinessSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
  });
  if (!parsed.success) {
    const fieldErrors: { name?: string; slug?: string } = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as "name" | "slug";
      fieldErrors[key] ??= issue.message;
    }
    return { fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("create_business", {
    p_name: parsed.data.name,
    p_slug: parsed.data.slug,
  });
  if (error) return { error: businessErrorMessage(error.message) };
  redirect("/app");
}
