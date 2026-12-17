import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export class HttpError extends Error { constructor(public status: number, msg: string) { super(msg); } }

/** Authenticated, rate-limited API handler. The service-role key stays on the server. */
export function handler(action: string, fn: (ctx: { db: SupabaseClient; userId: string; body: Record<string, unknown>; req: Request }) => Promise<unknown>) {
  return async (req: Request) => {
    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
      if (!url || !key) throw new HttpError(503, "Server is not configured yet");
      const db = createClient(url, key, { auth: { persistSession: false } });
      const token = req.headers.get("authorization")?.replace(/^Bearer /, "");
      const { data } = token ? await db.auth.getUser(token) : { data: { user: null } };
      if (!data.user) throw new HttpError(401, "Sign in first");
      const limit = await db.rpc("hit_rate_limit", { p_user: data.user.id, p_action: action, p_max: 20, p_seconds: 600 });
      if (limit.error) throw limit.error;
      if (!limit.data) throw new HttpError(429, "Too many requests. Try again in a few minutes.");
      const body = await req.json().catch(() => null);
      if (!body || typeof body !== "object") throw new HttpError(400, "Invalid request");
      return Response.json(await fn({ db, userId: data.user.id, body, req }));
    } catch (e) {
      if (e instanceof HttpError) return Response.json({ error: e.message }, { status: e.status });
      console.error(e);
      return Response.json({ error: "Server error" }, { status: 500 });
    }
  };
}
