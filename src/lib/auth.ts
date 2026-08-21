import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { homeForRoles, permissionsFor, type RoleName } from "./permissions";

export type SessionUser = {
  userId: number;
  uuid: string;
  schoolId: number | null;
  name: string;
  email: string;
  roles: string[];
  permissions: string[];
};

const COOKIE = "ts_session";

function secret() {
  return new TextEncoder().encode(process.env.APP_SECRET || "dev-secret");
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(user: SessionUser) {
  return new SignJWT(user)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(secret());
}

export async function readSessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload as unknown as SessionUser;
  } catch {
    return null;
  }
}

export async function setSessionCookie(user: SessionUser) {
  const token = await createSessionToken(user);
  const store = await cookies();
  store.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(COOKIE);
}

export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;
  return readSessionToken(token);
}

export async function requireSession(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    throw new Error("UNAUTHENTICATED");
  }
  return session;
}

export async function buildSessionFromUser(userId: number): Promise<SessionUser> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { roles: { include: { role: true } } },
  });
  if (!user || user.status !== "active") {
    throw new Error("USER_INACTIVE");
  }
  const roles = user.roles.map((r) => r.role.name as RoleName);
  return {
    userId: user.id,
    uuid: user.uuid,
    schoolId: user.schoolId,
    name: user.name,
    email: user.email,
    roles,
    permissions: permissionsFor(roles),
  };
}

export async function loginWithEmail(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
    include: { roles: { include: { role: true } } },
  });
  if (!user) return { error: "Email atau kata sandi salah." };
  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return { error: "Email atau kata sandi salah." };
  if (user.status !== "active") return { error: "Akun tidak aktif." };
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });
  const session = await buildSessionFromUser(user.id);
  await setSessionCookie(session);
  return { session, redirectTo: homeForRoles(session.roles) };
}

export { COOKIE as SESSION_COOKIE };
