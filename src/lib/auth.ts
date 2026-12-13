import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { db } from "./db";

const COOKIE = "kl_session";
const MAX_AGE = 60 * 60 * 12; // 12h

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set (min 32 chars)");
  return new TextEncoder().encode(s);
}

export type Session = { uid: string; email: string; name: string; role: "ADMIN" | "STAFF" };

export async function login(email: string, password: string): Promise<boolean> {
  const user = await db.user.findUnique({ where: { email: email.toLowerCase().trim() } });
  // Always run bcrypt to keep timing constant whether or not the user exists.
  const ok = await bcrypt.compare(password, user?.passwordHash ?? "$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinv");
  if (!user || !user.active || !ok) return false;

  const token = await new SignJWT({ email: user.email, name: user.name, role: user.role } satisfies Omit<Session, "uid">)
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());

  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
  return true;
}

export async function logout() {
  (await cookies()).delete(COOKIE);
}

export async function verifyToken(token?: string): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return { uid: payload.sub!, email: payload.email as string, name: payload.name as string, role: payload.role as Session["role"] };
  } catch {
    return null;
  }
}

export async function getSession() {
  return verifyToken((await cookies()).get(COOKIE)?.value);
}

/** Use at the top of every admin page AND every admin server action. */
export async function requireStaff(): Promise<Session> {
  const s = await getSession();
  if (!s) redirect("/admin/login");
  return s;
}

export async function requireAdmin(): Promise<Session> {
  const s = await requireStaff();
  if (s.role !== "ADMIN") throw new Error("Forbidden");
  return s;
}

export const SESSION_COOKIE = COOKIE;
