import { z } from "zod";

export const SEGMENTS = ["inactive_30d", "near_reward", "birthday_month", "all"] as const;
export type Segment = (typeof SEGMENTS)[number];

export const SEGMENT_INFO: Record<
  Segment,
  { label: string; description: string; message: string }
> = {
  inactive_30d: {
    label: "Hace tiempo que no vienen",
    description: "Sin sumar ni canjear en los últimos 30 días.",
    message:
      "Hola {nombre}, te echamos de menos en {negocio}. Pasa esta semana y sigue sumando para tu premio 🎁",
  },
  near_reward: {
    label: "Cerca de su premio",
    description: "Les falta poco para el premio más barato.",
    message:
      "Hola {nombre}, ¡estás a un paso de tu premio en {negocio}! Te esperamos para completarlo 🎉",
  },
  birthday_month: {
    label: "Cumplen años este mes",
    description: "Cumpleaños en el mes actual.",
    message:
      "Hola {nombre}, ¡feliz cumpleaños! En {negocio} queremos celebrarlo contigo 🎂 Pasa a vernos este mes.",
  },
  all: {
    label: "Todos los clientes",
    description: "Todos los inscritos en tu programa.",
    message: "Hola {nombre}, tenemos novedades en {negocio}. ¡Te esperamos!",
  },
};

export const isSegment = (v: unknown): v is Segment => SEGMENTS.includes(v as Segment);

/** Reemplaza {nombre} (solo el primer nombre) y {negocio}. */
export function renderMessage(
  template: string,
  customerName: string,
  businessName: string,
): string {
  const first = customerName.trim().split(/\s+/)[0] || "";
  return template.replaceAll("{nombre}", first).replaceAll("{negocio}", businessName);
}

/** Enlace de WhatsApp para un E.164 chileno ("+56912345678" -> wa.me/56912345678). Null si no es válido. */
export function waLink(phone: string, text: string): string | null {
  if (!/^\+569\d{8}$/.test(phone)) return null;
  return `https://wa.me/${phone.slice(1)}?text=${encodeURIComponent(text)}`;
}

export const campaignSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Ponle un nombre a la campaña.")
    .max(80, "El nombre puede tener hasta 80 caracteres."),
  segment: z.enum(SEGMENTS, { error: "Elige un segmento." }),
  message: z
    .string()
    .trim()
    .min(5, "Escribe el mensaje que quieres enviar.")
    .max(500, "El mensaje puede tener hasta 500 caracteres."),
});

export type SegmentCustomer = {
  customer_id: string;
  name: string;
  phone: string;
  balance: number;
  birthday: string | null;
  last_visit: string | null;
};
