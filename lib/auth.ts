import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { Role } from "./types";

const secret = new TextEncoder().encode(process.env.AUTH_SECRET || "pulse-development-secret-change-me");
export type SessionUser = { id: string; name: string; username: string; role: Role; title: string };

export async function createSession(user: SessionUser) {
  const token = await new SignJWT(user).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("12h").sign(secret);
  const jar = await cookies();
  jar.set("pulse_session", token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 12, path: "/" });
}

export async function getSession(): Promise<SessionUser | null> {
  try {
    const jar = await cookies();
    const token = jar.get("pulse_session")?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as SessionUser;
  } catch { return null; }
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete("pulse_session");
}
