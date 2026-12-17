// Servidor falso con el mismo contrato que las RPC de H3 (cliente) y H4 (caja), más lo mínimo de Auth y REST
// para que el panel reconozca a una dueña autenticada. Permite probar los flujos sin Supabase.
// La fuente de verdad del contrato son tests/db/h3.sql y tests/db/h4.sql: si cambia la SQL, actualiza este archivo.
import { createServer } from "node:http";
import { randomBytes, randomUUID } from "node:crypto";

const PORT = Number(process.env.MOCK_SUPABASE_PORT ?? 54331);
const COOLDOWN_SECONDS = 30 * 60;
const PIN = "1234";

const BUSINESS_ID = "11111111-1111-4111-8111-111111111111";
const BUSINESS = { name: "Café Peñuelas", slug: "cafe-penuelas", color: "#0F766E", logo_url: null };
const PROGRAM = {
  name: "Club Peñuelas",
  type: "stamps",
  stamps_goal: 8,
  min_amount_per_stamp: 0,
  points_per_1000: null,
  cooldown_minutes: 30,
};
const REWARDS = [
  { id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", name: "Café grande gratis", cost: 8 },
  { id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", name: "Postre del día", cost: 12 },
];
const USER = {
  id: "22222222-2222-4222-8222-222222222222",
  aud: "authenticated",
  role: "authenticated",
  email: "duena@cafe.cl",
  app_metadata: {},
  user_metadata: {},
  created_at: "2026-01-01T00:00:00Z",
};

/** token -> { id, name, phone, birthday, balance, consent_at, lastEarnAt, txs[] } */
let cards = new Map();
/** Estado de caja de la dueña: sesiones abiertas e intentos de PIN. */
let showAmounts = false;
let caja = { sessions: new Set(), failed: 0, lockedUntil: 0 };

const pgError = (message, details = null) => ({
  status: 400,
  body: { code: "P0001", details, hint: null, message },
});
const publicCard = (c) => ({
  business: BUSINESS,
  customer: c.name,
  balance: c.balance,
  lifetime: c.balance,
  program: PROGRAM,
  rewards: REWARDS,
  movements: c.txs
    .slice(-10)
    .reverse()
    .map((t) => ({
      kind: t.kind,
      delta: t.delta,
      reward: t.reason ?? null,
      amount_clp: showAmounts && t.amount != null ? t.amount : null,
      created_at: t.at,
    })),
});
const cajaCard = (c) => {
  const last = c.txs.at(-1);
  const remaining = c.lastEarnAt
    ? Math.max(0, Math.ceil((c.lastEarnAt + COOLDOWN_SECONDS * 1000 - Date.now()) / 1000))
    : 0;
  return {
    card_id: c.id,
    customer: c.name,
    phone: c.phone,
    balance: c.balance,
    lifetime: c.balance,
    program: PROGRAM,
    cooldown_remaining_seconds: remaining,
    rewards: REWARDS.map((r) => ({ ...r, affordable: c.balance >= r.cost })),
    last_transaction: last
      ? {
          id: last.id,
          kind: last.kind,
          delta: last.delta,
          created_at: last.at,
          voidable: last.kind === "earn" || last.kind === "redeem",
        }
      : null,
  };
};
const cardById = (id) => [...cards.values()].find((c) => c.id === id);
const requireSession = (s) => (caja.sessions.has(s) ? null : pgError("sesion_caja_invalida"));
const tx = (c, kind, delta, reason = null, amount = null) => {
  const t = { id: randomUUID(), kind, delta, reason, amount, at: new Date().toISOString() };
  c.txs.push(t);
  return t;
};

// ---- H5: panel ----
const PROGRAM_ID = "55555555-5555-4555-8555-555555555555";
const CUSTOMER = {
  id: "66666666-6666-4666-8666-666666666666",
  name: "Camila Rojas",
  phone: "+56987654321",
  birthday: "1990-05-10",
  consent_at: "2026-01-02T15:00:00Z",
  created_at: "2026-01-02T15:00:00Z",
  cards: [
    {
      id: "77777777-7777-4777-8777-777777777777",
      balance: 3,
      lifetime: 9,
      programs: { name: "Club", type: "stamps" },
      last_earn_at: null,
    },
  ],
};
const CUSTOMER_TXS = [
  {
    id: "88888888-8888-4888-8888-888888888881",
    kind: "redeem",
    delta: -5,
    amount_clp: null,
    reason: null,
    created_at: "2026-02-03T15:00:00Z",
    cards: {
      customer_id: CUSTOMER.id,
      customers: { name: CUSTOMER.name },
      programs: { type: "stamps" },
    },
  },
  {
    id: "88888888-8888-4888-8888-888888888882",
    kind: "earn",
    delta: 1,
    amount_clp: 4500,
    reason: null,
    created_at: "2026-02-02T15:00:00Z",
    cards: {
      customer_id: CUSTOMER.id,
      customers: { name: CUSTOMER.name },
      programs: { type: "stamps" },
    },
  },
];

// ---- H4 3/3: equipo ----
const OWNER_ID = "22222222-2222-4222-8222-222222222222";
let team = { pin: false, invites: [], staff: [] };

const rpc = {
  has_pin: () => team.pin,
  set_pin: ({ p_pin }) => {
    if (!/^[0-9]{4}$/.test(String(p_pin ?? ""))) return pgError("pin_invalido");
    team.pin = true;
    return null;
  },
  invite_staff: ({ p_email }) => {
    const email = String(p_email ?? "")
      .trim()
      .toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return pgError("correo_invalido");
    if (email === "duena@cafe.cl") return pgError("ya_es_miembro");
    if (team.invites.some((i) => i.email === email)) return pgError("invitacion_pendiente");
    const inv = { id: randomUUID(), email };
    team.invites.push(inv);
    return inv;
  },
  accept_invitations: () => 0,
  plan_usage: () => ({
    plan: "pro",
    customers: 42,
    max_customers: 50,
    members: 1,
    max_members: 5,
    campaigns_enabled: true,
    active: true,
    trial_days_left: null,
  }),
  campaign_segment: ({ p_segment }) =>
    p_segment === "birthday_month"
      ? []
      : [
          {
            customer_id: CUSTOMER.id,
            name: CUSTOMER.name,
            phone: CUSTOMER.phone,
            balance: 3,
            birthday: null,
            last_visit: null,
          },
          {
            customer_id: "99999999-9999-4999-8999-999999999999",
            name: "Beto Soto",
            phone: "+56911112222",
            balance: 1,
            birthday: null,
            last_visit: null,
          },
        ],
  dashboard_kpis: () => ({
    customers: 40,
    active_30d: 12,
    visits_per_week: 7.5,
    return_rate: 55,
    redeemed_30d: 3,
    near_reward: 4,
    avg_ticket_clp: null,
  }),

  // ---- H3: cliente ----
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
      id: randomUUID(),
      name: String(p_name).trim(),
      phone: p_phone,
      birthday: p_birthday ?? null,
      balance: 0,
      consent_at: new Date().toISOString(),
      lastEarnAt: 0,
      txs: [],
    });
    return token;
  },

  get_card: ({ p_token }) => (cards.has(p_token) ? publicCard(cards.get(p_token)) : null),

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

  // ---- H4: caja ----
  unlock_caja: ({ p_pin }) => {
    if (caja.lockedUntil > Date.now())
      return {
        ok: false,
        error: "pin_bloqueado",
        retry_after_seconds: Math.ceil((caja.lockedUntil - Date.now()) / 1000),
      };
    if (p_pin !== PIN) {
      caja.failed += 1;
      if (caja.failed >= 5) {
        caja.failed = 0;
        caja.lockedUntil = Date.now() + 15 * 60 * 1000;
        return { ok: false, error: "pin_bloqueado", retry_after_seconds: 900 };
      }
      return { ok: false, error: "pin_incorrecto", attempts_left: 5 - caja.failed };
    }
    caja.failed = 0;
    const session = randomUUID();
    caja.sessions.add(session);
    return { ok: true, session };
  },

  lock_caja: ({ p_session }) => (caja.sessions.delete(p_session), null),

  find_card: ({ p_session, p_query }) => {
    const bad = requireSession(p_session);
    if (bad) return bad;
    const q = String(p_query ?? "").trim();
    const token = /([0-9a-f]{24})\/?$/.exec(q)?.[1];
    const digits = q.replace(/\D/g, "");
    const found = token
      ? cards.get(token)
      : digits.length >= 8
        ? [...cards.values()].find((c) => c.phone.slice(-8) === digits.slice(-8))
        : null;
    return found ? cajaCard(found) : null;
  },

  card_recovery_link: ({ p_session, p_card }) => {
    const bad = requireSession(p_session);
    if (bad) return bad;
    const c = cardById(p_card);
    if (!c) return pgError("tarjeta_no_encontrada");
    const token = [...cards.entries()].find(([, v]) => v === c)?.[0];
    return { token, customer: c.name, phone: c.phone, business: BUSINESS.name };
  },

  add_transaction: ({ p_session, p_card, p_amount_clp }) => {
    const bad = requireSession(p_session);
    if (bad) return bad;
    const c = cardById(p_card);
    if (!c) return pgError("tarjeta_no_encontrada");
    if (p_amount_clp != null && p_amount_clp < 0) return pgError("monto_invalido");
    const remaining = c.lastEarnAt
      ? Math.ceil((c.lastEarnAt + COOLDOWN_SECONDS * 1000 - Date.now()) / 1000)
      : 0;
    if (remaining > 0) return pgError("cooldown", String(remaining));
    c.balance += 1;
    c.lastEarnAt = Date.now();
    tx(c, "earn", 1);
    return cajaCard(c);
  },

  redeem_reward: ({ p_session, p_card, p_reward }) => {
    const bad = requireSession(p_session);
    if (bad) return bad;
    const c = cardById(p_card);
    if (!c) return pgError("tarjeta_no_encontrada");
    const r = REWARDS.find((x) => x.id === p_reward);
    if (!r) return pgError("premio_invalido");
    if (c.balance < r.cost) return pgError("saldo_insuficiente");
    c.balance -= r.cost;
    tx(c, "redeem", -r.cost, r.name);
    return cajaCard(c);
  },

  void_transaction: ({ p_session, p_tx, p_reason }) => {
    const bad = requireSession(p_session);
    if (bad) return bad;
    const c = [...cards.values()].find((x) => x.txs.some((t) => t.id === p_tx));
    if (!c) return pgError("transaccion_no_encontrada");
    if (String(p_reason ?? "").trim().length < 3) return pgError("motivo_requerido");
    const t = c.txs.find((x) => x.id === p_tx);
    if (c.txs.at(-1).id !== t.id) return pgError("solo_ultima_operacion");
    c.balance -= t.delta;
    if (t.kind === "earn") c.lastEarnAt = 0;
    tx(c, "void", -t.delta);
    return cajaCard(c);
  },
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

    // ---- Controles de prueba ----
    if (url.pathname === "/__mock/ping") return send(200, { ok: true });
    if (url.pathname === "/__mock/reset")
      return ((cards = new Map()), (showAmounts = false), send(200, { ok: true }));
    if (url.pathname === "/__mock/reset-caja")
      return ((caja = { sessions: new Set(), failed: 0, lockedUntil: 0 }), send(200, { ok: true }));
    if (url.pathname === "/__mock/balance") {
      const c = cards.get(body.token);
      if (c) c.balance = body.balance;
      return send(200, { ok: !!c });
    }
    if (url.pathname === "/__mock/show-amounts")
      return ((showAmounts = !!body.on), send(200, { ok: true }));
    if (url.pathname === "/__mock/tx") {
      const c = cards.get(body.token);
      if (c) tx(c, body.kind, body.delta, body.reason ?? null, body.amount ?? null);
      return send(200, { ok: !!c });
    }
    if (url.pathname === "/__mock/backdate") {
      const c = cards.get(body.token);
      if (c) c.lastEarnAt = 0; // como si hubieran pasado los 30 minutos
      return send(200, { ok: !!c });
    }

    if (url.pathname === "/__mock/reset-team")
      return ((team = { pin: false, invites: [], staff: [] }), send(200, { ok: true }));

    // ---- Auth y REST mínimos (panel y caja) ----
    if (url.pathname === "/auth/v1/user") return send(200, USER);
    if (url.pathname === "/rest/v1/campaigns")
      return req.method === "POST"
        ? send(201, [])
        : send(200, [
            {
              id: randomUUID(),
              name: "Reactivación de verano",
              segment: "inactive_30d",
              created_at: "2026-02-01T15:00:00Z",
            },
          ]);
    if (url.pathname === "/rest/v1/customers" && req.method === "DELETE") {
      // Sin estado: los proyectos mobile y desktop comparten este servidor y corren en paralelo.
      return send(200, [{ id: CUSTOMER.id }]);
    }
    if (url.pathname === "/rest/v1/customers") {
      const q = decodeURIComponent(url.search);
      const id = /(?:^|[?&])id=eq\.([\w-]+)/.exec(q)?.[1];
      let list = [CUSTOMER];
      if (id) list = list.filter((c) => c.id === id);
      const term = /name\.ilike\.%([^%,]*)%/.exec(q)?.[1];
      if (term) list = list.filter((c) => c.name.toLowerCase().includes(term.toLowerCase()));
      return send(200, list);
    }
    if (url.pathname === "/rest/v1/transactions") return send(200, CUSTOMER_TXS);
    if (url.pathname === "/rest/v1/programs")
      return send(200, [
        {
          id: PROGRAM_ID,
          business_id: BUSINESS_ID,
          type: "stamps",
          name: "Club",
          stamps_goal: 8,
          min_amount_per_stamp: 0,
          points_per_1000: null,
          cooldown_minutes: 30,
          points_expire_months: null,
          active: true,
        },
      ]);
    if (url.pathname === "/rest/v1/rewards")
      return send(
        200,
        REWARDS.map((r) => ({ ...r, program_id: PROGRAM_ID, active: true })),
      );
    if (url.pathname === "/rest/v1/invitations") {
      if (req.method === "DELETE") {
        const id = /(?:^|[?&])id=eq\.([\w-]+)/.exec(url.search)?.[1];
        team.invites = team.invites.filter((i) => i.id !== id);
        res.writeHead(204);
        return res.end();
      }
      return send(200, team.invites);
    }
    if (url.pathname === "/rest/v1/memberships" && req.method === "DELETE") {
      res.writeHead(204);
      return res.end();
    }
    if (url.pathname === "/rest/v1/memberships" && !url.search.includes("businesses"))
      return send(200, [
        { id: randomUUID(), user_id: OWNER_ID, role: "owner", display_name: "Dueña Café" },
        ...team.staff,
      ]);
    if (url.pathname === "/rest/v1/memberships")
      return send(200, [
        {
          role: "owner",
          businesses: { id: BUSINESS_ID, name: BUSINESS.name, slug: BUSINESS.slug, plan: "trial" },
        },
      ]);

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
