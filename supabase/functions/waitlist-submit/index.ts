import { createClient } from "npm:@supabase/supabase-js@2";
const SITE_ORIGIN = Deno.env.get("SITE_ORIGIN") ?? "https://spaceova.github.io";
const TURNSTILE_SECRET_KEY = Deno.env.get("TURNSTILE_SECRET_KEY") ?? "";
const TURNSTILE_EXPECTED_HOSTNAME = Deno.env.get("TURNSTILE_EXPECTED_HOSTNAME") ?? "spaceova.github.io";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RATE_LIMIT_HMAC_SECRET = Deno.env.get("RATE_LIMIT_HMAC_SECRET") ?? SERVICE_ROLE_KEY;
const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
function cors(origin: string) {
  return { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
    "Access-Control-Max-Age": "86400", "Vary": "Origin", "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
}
function reply(origin: string, status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), { status, headers: cors(origin) });
}
function clientIp(req: Request): string | null {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded.split(",").map((v) => v.trim()).filter(Boolean);
    const last = parts[0];
    if (last && last.length <= 64) return last;
  }
  const real = req.headers.get("x-real-ip")?.trim();
  return real && real.length <= 64 ? real : null;
}
async function ipDigest(ip: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(RATE_LIMIT_HMAC_SECRET),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const bytes = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(ip)));
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function verifyChallenge(token: string, ip: string): Promise<boolean> {
  if (!TURNSTILE_SECRET_KEY || !token || token.length > 2048) return false;
  const form = new URLSearchParams({ secret: TURNSTILE_SECRET_KEY, response: token, remoteip: ip });
  const resultResponse = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
  if (!resultResponse.ok) return false;
  const result = await resultResponse.json();
  return result.success === true && result.hostname === TURNSTILE_EXPECTED_HOSTNAME && result.action === "waitlist";
}
Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") ?? "";
  if (origin !== SITE_ORIGIN) return new Response("Forbidden origin", { status: 403 });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== "POST") return reply(origin, 405, { error: "Method not allowed." });
  if (Number(req.headers.get("content-length") ?? "0") > 4096) return reply(origin, 413, { error: "Request too large." });
  try {
    const raw = await req.text();
    if (raw.length > 4096) return reply(origin, 413, { error: "Request too large." });
    const data = JSON.parse(raw);
    const name = typeof data.name === "string" ? data.name.trim() : "";
    const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
    const honeypot = typeof data.website === "string" ? data.website.trim() : "";
    const elapsedMs = Number(data.elapsedMs ?? 0);
    const token = typeof data.turnstileToken === "string" ? data.turnstileToken : "";
    if (honeypot) return reply(origin, 200, { ok: true, message: "Thanks for your interest." });
    if (name.length < 1 || name.length > 80 || email.length < 5 || email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !Number.isFinite(elapsedMs) || elapsedMs < 1200) {
      return reply(origin, 400, { error: "Please check your details and try again." });
    }
    const ip = clientIp(req);
    if (!ip) return reply(origin, 400, { error: "Unable to verify this request. Please try again." });
    const { data: allowed, error: limitError } = await supabase.rpc("consume_spaceova_waitlist_limit",
      { p_ip_hash: await ipDigest(ip), p_limit: 5, p_window_seconds: 900 });
    if (limitError) {
      console.error("Waitlist rate-limit check failed:", limitError.message);
      return reply(origin, 503, { error: "The waitlist is temporarily unavailable." });
    }
    if (allowed !== true) return reply(origin, 429, { error: "Too many attempts. Please try again later." });
    if (!(await verifyChallenge(token, ip))) {
      return reply(origin, 403, { error: "Security verification is unavailable or incomplete. Please try again later." });
    }
    const { error } = await supabase.from("spaceova_waitlist").insert({ name, email });
    if (error?.code === "23505") return reply(origin, 409, { error: "This email is already on the waitlist." });
    if (error) {
      console.error("Waitlist insert failed:", error.message);
      return reply(origin, 503, { error: "We couldn't submit your request. Please try again." });
    }
    return reply(origin, 201, { ok: true, message: "You're on the SpaceOva waitlist." });
  } catch (error) {
    console.error("Waitlist request failed:", error instanceof Error ? error.message : "Unknown error");
    return reply(origin, 400, { error: "Invalid request. Please try again." });
  }
});