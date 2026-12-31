/* Auth: bcryptjs password hashing + signed JWT session cookies (jose).
   Two separate cookies: customer session and admin session. */
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import prisma from "@/lib/db";

const CUSTOMER_COOKIE = "rehsa_cust";
const ADMIN_COOKIE = "rehsa_admin";
const SESSION_HOURS = 24 * 14;

function secret(): Uint8Array {
  const s = process.env.AUTH_SECRET || "dev-only-secret";
  return new TextEncoder().encode(s);
}

export async function hashPassword(pw: string) {
  return bcrypt.hash(pw, 10);
}
export async function verifyPassword(pw: string, hash: string) {
  return bcrypt.compare(pw, hash);
}

async function sign(payload: Record<string, unknown>): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(secret());
}

export async function readToken<T = Record<string, unknown>>(token: string): Promise<T | null> {
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload as T;
  } catch {
    return null;
  }
}

/* ---------------- customer ---------------- */
export async function setCustomerSession(customerId: string) {
  const token = await sign({ sub: customerId, typ: "customer" });
  const jar = await cookies();
  jar.set(CUSTOMER_COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: SESSION_HOURS * 3600, secure: process.env.NODE_ENV === "production" });
}
export async function clearCustomerSession() {
  const jar = await cookies();
  jar.delete(CUSTOMER_COOKIE);
}
export async function getCustomer() {
  const jar = await cookies();
  const token = jar.get(CUSTOMER_COOKIE)?.value;
  if (!token) return null;
  const payload = await readToken<{ sub?: string; typ?: string }>(token);
  if (!payload?.sub || payload.typ !== "customer") return null;
  return prisma.customer.findUnique({ where: { id: payload.sub } });
}

/* ---------------- admin ---------------- */
export type AdminSession = { id: string; username: string; name: string; role: string };

export async function setAdminSession(admin: AdminSession) {
  const token = await sign({ sub: admin.id, username: admin.username, name: admin.name, role: admin.role, typ: "admin" });
  const jar = await cookies();
  jar.set(ADMIN_COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: SESSION_HOURS * 3600, secure: process.env.NODE_ENV === "production" });
}
export async function clearAdminSession() {
  const jar = await cookies();
  jar.delete(ADMIN_COOKIE);
}
export async function getAdmin(): Promise<AdminSession | null> {
  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  const payload = await readToken<{ sub?: string; username?: string; name?: string; role?: string; typ?: string }>(token);
  if (!payload?.sub || payload.typ !== "admin") return null;
  return { id: payload.sub, username: payload.username!, name: payload.name!, role: payload.role! };
}

/* ---------------- rate limiting (in-memory; swap for Redis in production) ---------------- */
const attempts = new Map<string, { n: number; t: number }>();
export function rateLimit(key: string, max = 5, windowMs = 10 * 60 * 1000): { ok: boolean; retryInMin: number } {
  const now = Date.now();
  const rec = attempts.get(key);
  if (rec && rec.n >= max && now - rec.t < windowMs) {
    return { ok: false, retryInMin: Math.ceil((windowMs - (now - rec.t)) / 60000) };
  }
  return { ok: true, retryInMin: 0 };
}
export function recordFail(key: string) {
  const now = Date.now();
  const rec = attempts.get(key);
  if (!rec || now - rec.t > 10 * 60 * 1000) attempts.set(key, { n: 1, t: now });
  else attempts.set(key, { n: rec.n + 1, t: rec.t });
}
export function clearFails(key: string) {
  attempts.delete(key);
}
export function clearAllRateLimits() {
  attempts.clear();
}
