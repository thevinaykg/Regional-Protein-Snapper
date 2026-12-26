import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * Lightweight server-side guard for the free tier's daily AI limit.
 *
 * 1. A signed cookie `ps_ai=<day>.<count>.<sig>` counts successful parses per client-local day
 *    (shared across serverless instances, tamper-proof thanks to the HMAC, but a user who
 *    clears cookies starts over, same as clearing localStorage).
 * 2. A best-effort in-memory per-IP cap (per warm instance) stops scripted abuse that drops
 *    cookies. It is not a billing-grade limiter; use a KV store (Upstash/Vercel KV) for that.
 */
const COOKIE = "ps_ai";
const IP_DAILY_CAP = 30; // 10x the free limit: generous for shared Wi-Fi, still a brake
const DAY_MS = 86_400_000;

const secretFor = (apiKey: string) =>
  createHash("sha256").update(`proteinsnap-quota:${apiKey}`).digest();

const sign = (apiKey: string, day: string, count: number) =>
  createHmac("sha256", secretFor(apiKey)).update(`${day}.${count}`).digest("hex").slice(0, 32);

/** The client's local day, but only if it is within ~1.5 days of server UTC (blocks "future day" resets). */
export function resolveDay(header: string | null, now = Date.now()): string {
  const utc = new Date(now).toISOString().slice(0, 10);
  if (header && /^\d{4}-\d{2}-\d{2}$/.test(header)) {
    const diff = Math.abs(Date.parse(`${header}T12:00:00Z`) - Date.parse(`${utc}T12:00:00Z`));
    if (Number.isFinite(diff) && diff <= 1.5 * DAY_MS) return header;
  }
  return utc;
}

export function readCount(cookieHeader: string | null, day: string, apiKey: string): number {
  const raw = cookieHeader
    ?.split(/;\s*/)
    .find((c) => c.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1);
  if (!raw) return 0;
  const [d, n, sig] = raw.split(".");
  const count = Number(n);
  if (d !== day || !Number.isInteger(count) || count < 0 || !sig) return 0;
  const expected = sign(apiKey, d, count);
  if (sig.length !== expected.length) return 0;
  return timingSafeEqual(Buffer.from(sig), Buffer.from(expected)) ? count : 0;
}

export function setCookieHeader(day: string, count: number, apiKey: string): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE}=${day}.${count}.${sign(apiKey, day, count)}; Path=/api/parse-meal; Max-Age=172800; HttpOnly; SameSite=Lax${secure}`;
}

const ipHits = new Map<string, { n: number; resetAt: number }>();

/** Counts the request and says whether this IP is still under its rolling 24h cap. */
export function ipAllowed(ip: string, now = Date.now()): boolean {
  if (ipHits.size > 5000) {
    for (const [k, v] of ipHits) if (v.resetAt < now) ipHits.delete(k);
  }
  const hit = ipHits.get(ip);
  if (!hit || hit.resetAt < now) {
    ipHits.set(ip, { n: 1, resetAt: now + DAY_MS });
    return true;
  }
  hit.n += 1;
  return hit.n <= IP_DAILY_CAP;
}

export const clientIp = (req: Request) =>
  req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
