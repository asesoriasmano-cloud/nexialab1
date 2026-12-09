import type { BrowserContext, APIRequestContext } from "@playwright/test";

export const MOCK = `http://127.0.0.1:${process.env.MOCK_SUPABASE_PORT ?? 54331}`;
export const randomPhone = () => `+569${Math.floor(10_000_000 + Math.random() * 89_999_999)}`;

const b64url = (v: unknown) =>
  Buffer.from(typeof v === "string" ? v : JSON.stringify(v)).toString("base64url");

/** Deja a la dueña autenticada contra el Supabase falso (cookie de sesión que entiende @supabase/ssr). */
export async function signInAsOwner(context: BrowserContext) {
  const url = new URL(MOCK);
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const user = {
    id: "22222222-2222-4222-8222-222222222222",
    aud: "authenticated",
    role: "authenticated",
    email: "duena@cafe.cl",
    app_metadata: {},
    user_metadata: {},
    created_at: "2026-01-01T00:00:00Z",
  };
  const jwt = `${b64url({ alg: "HS256", typ: "JWT" })}.${b64url({ sub: user.id, role: "authenticated", exp })}.firma`;
  const session = {
    access_token: jwt,
    refresh_token: "refresh-de-prueba",
    expires_at: exp,
    expires_in: 3600,
    token_type: "bearer",
    user,
  };
  await context.addCookies([
    {
      name: `sb-${url.hostname.split(".")[0]}-auth-token`,
      value: `base64-${b64url(session)}`,
      url: "http://localhost:3000",
    },
  ]);
}

/** Crea un cliente en el Supabase falso por la misma RPC pública que usa /u/[slug]. */
export async function createCustomer(
  request: APIRequestContext,
  phone = randomPhone(),
  name = "Camila Rojas",
) {
  const res = await request.post(`${MOCK}/rest/v1/rpc/enroll_customer`, {
    data: {
      p_slug: "cafe-penuelas",
      p_name: name,
      p_phone: phone,
      p_birthday: null,
      p_consent: true,
    },
  });
  return { phone, token: (await res.json()) as string };
}
