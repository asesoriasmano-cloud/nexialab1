// Servidor falso con el mismo contrato que las RPC públicas de H3 (get_public_business, enroll_customer,
// get_card, export_card_data, delete_card_data). Permite probar el flujo del cliente sin Supabase.
// La fuente de verdad del contrato es tests/db/h3.sql: si cambia la SQL, actualiza este archivo.
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";

const PORT = Number(process.env.MOCK_SUPABASE_PORT ?? 54331);
const BUSINESS = { name: "Café Peñuelas", slug: "cafe-penuelas", color: "#0F766E", logo_url: null };
const PROGRAM = {
  name: "Club Peñuelas",
  type: "stamps",
  stamps_goal: 8,
  min_amount_per_stamp: 0,
  points_per_1000: null,
};
const REWARDS = [
  { id: "r1", name: "Café grande gratis", cost: 8 },
  { id: "r2", name: "Postre del día", cost: 12 },
];

/** token -> { name, phone, birthday, balance, consent_at } */
let cards = new Map();

const pgError = (message) => ({
  status: 400,
  body: { code: "P0001", details: null, hint: null, message },
});
const cardJson = (c) => ({
  business: BUSINESS,
  customer: c.name,
  balance: c.balance,
  lifetime: c.balance,
  program: PROGRAM,
  rewards: REWARDS,
});

const rpc = {
  get_public_business: ({ p_slug }) =>
    String(p_slug).toLowerCase() === BUSINESS.slug
      ? {
          name: BUSINESS.name,
          slug: BUSINESS.slug,
          brand_color: BUSINESS.color,
          logo_url: null,
          program: PROGRAM,
        }
      : null,

  enroll_customer: ({ p_slug, p_name, p_phone, p_birthday, p_consent }) => {
    if (p_consent !== true) return pgError("consentimiento_requerido");
    if (!String(p_name ?? "").trim()) return pgError("nombre_invalido");
    if (!/^\+569[0-9]{8}$/.test(p_phone ?? "")) return pgError("telefono_invalido");
    if (String(p_slug).toLowerCase() !== BUSINESS.slug) return pgError("negocio_no_disponible");
    if ([...cards.values()].some((c) => c.phone === p_phone)) return pgError("telefono_registrado");
    const token = randomBytes(12).toString("hex");
    cards.set(token, {
      name: String(p_name).trim(),
      phone: p_phone,
      birthday: p_birthday ?? null,
      balance: 0,
      consent_at: new Date().toISOString(),
    });
    return token;
  },

  get_card: ({ p_token }) => (cards.has(p_token) ? cardJson(cards.get(p_token)) : null),

  export_card_data: ({ p_token }) => {
    const c = cards.get(p_token);
    return c
      ? {
          business: BUSINESS.name,
          customer: {
            name: c.name,
            phone: c.phone,
            birthday: c.birthday,
            consent_at: c.consent_at,
          },
          balance: c.balance,
          lifetime: c.balance,
          transactions: [],
        }
      : null;
  },

  delete_card_data: ({ p_token }) => cards.delete(p_token),
};

const server = createServer((req, res) => {
  let raw = "";
  req.on("data", (d) => (raw += d));
  req.on("end", () => {
    const send = (status, body) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(body));
    };
    const body = raw ? JSON.parse(raw) : {};
    const url = new URL(req.url, "http://localhost");

    // Controles de prueba
    if (url.pathname === "/__mock/ping") return send(200, { ok: true });
    if (url.pathname === "/__mock/reset") return ((cards = new Map()), send(200, { ok: true }));
    if (url.pathname === "/__mock/balance") {
      const c = cards.get(body.token);
      if (c) c.balance = body.balance;
      return send(200, { ok: !!c });
    }

    const m = /^\/rest\/v1\/rpc\/(\w+)$/.exec(url.pathname);
    if (m && rpc[m[1]]) {
      const out = rpc[m[1]](body);
      if (out && typeof out === "object" && "status" in out && "body" in out)
        return send(out.status, out.body);
      return send(200, out);
    }
    send(404, { message: "no mock for " + url.pathname });
  });
});
server.listen(PORT, "127.0.0.1", () => console.log(`mock supabase en :${PORT}`));
