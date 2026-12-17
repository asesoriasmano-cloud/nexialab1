import Link from "next/link";
import { CampaignComposer } from "@/components/campaign-composer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PlanUsage } from "@/lib/plan";
import { isSegment, SEGMENT_INFO, SEGMENTS, type SegmentCustomer } from "@/lib/campaigns";
import { getCurrentBusiness } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata = { title: "Campañas — Soy Fiel" };

type Past = { id: string; name: string; segment: string; created_at: string };

export default async function CampanasPage({
  searchParams,
}: {
  searchParams: Promise<{ segmento?: string }>;
}) {
  const business = (await getCurrentBusiness())!;
  if (business.role !== "owner")
    return <p className="text-muted-foreground">Solo el dueño puede enviar campañas.</p>;

  const supabaseUsage = await createClient();
  const { data: usageData } = await supabaseUsage.rpc("plan_usage", { p_business: business.id });
  if (usageData && !(usageData as PlanUsage).campaigns_enabled)
    return (
      <section className="space-y-3">
        <h1 className="text-2xl font-semibold tracking-tight">Campañas por WhatsApp</h1>
        <p className="rounded-lg border bg-muted px-3 py-2 text-sm">
          Las campañas están incluidas en la prueba y en los planes Pro y Plus. Elige un plan para
          escribirle a tus clientes inactivos, cercanos a su premio o que cumplen años.
        </p>
      </section>
    );

  const raw = (await searchParams).segmento;
  const segment = isSegment(raw) ? raw : "inactive_30d";
  const info = SEGMENT_INFO[segment];

  const supabase = await createClient();
  const [{ data: seg }, { data: past }] = await Promise.all([
    supabase.rpc("campaign_segment", { p_business: business.id, p_segment: segment }),
    supabase
      .from("campaigns")
      .select("id, name, segment, created_at")
      .eq("business_id", business.id)
      .order("created_at", { ascending: false })
      .limit(10),
  ]);
  const customers = (seg as SegmentCustomer[] | null) ?? [];

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Campañas por WhatsApp</h1>
      <p className="text-sm text-muted-foreground">
        Elige a quién escribirle y envía el mensaje uno a uno desde tu WhatsApp. Soy Fiel no envía
        nada por ti.
      </p>

      <nav aria-label="Segmentos" className="flex flex-wrap gap-1.5">
        {SEGMENTS.map((s) => (
          <Link
            key={s}
            href={`/app/campanas?segmento=${s}`}
            aria-current={s === segment ? "page" : undefined}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm",
              s === segment
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-background hover:bg-muted",
            )}
          >
            {SEGMENT_INFO[s].label}
          </Link>
        ))}
      </nav>
      <p className="text-sm">{info.description}</p>

      <Card>
        <CardContent className="pt-6">
          {/* key: al cambiar de segmento se reinicia el mensaje con su plantilla */}
          <CampaignComposer
            key={segment}
            segment={segment}
            segmentLabel={info.label}
            initialMessage={info.message}
            businessName={business.name}
            customers={customers}
          />
        </CardContent>
      </Card>

      {((past as Past[] | null) ?? []).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Historial</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y text-sm">
              {(past as Past[]).map((c) => (
                <li key={c.id} className="flex justify-between gap-3 py-2">
                  <span>
                    {c.name}
                    <span className="ml-2 text-muted-foreground">
                      {isSegment(c.segment) ? SEGMENT_INFO[c.segment].label : c.segment}
                    </span>
                  </span>
                  <span className="text-muted-foreground">
                    {new Intl.DateTimeFormat("es-CL", {
                      dateStyle: "medium",
                      timeZone: "America/Santiago",
                    }).format(new Date(c.created_at))}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </section>
  );
}
