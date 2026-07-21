import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createSession } from "@/lib/auth";
import { members } from "@/lib/demo-data";
import { getDatabase, isMongoConfigured } from "@/lib/mongodb";
import type { Role } from "@/lib/types";

const DEMO_PASSWORD = "Pulse@123";

export async function POST(request: Request) {
  const { username, password, role } = await request.json() as { username?: string; password?: string; role?: Role };
  if (!username || !password || !role) return NextResponse.json({ error: "Username, password, and role are required." }, { status: 400 });

  if (!isMongoConfigured()) {
    const member = members.find(item => item.username.toLowerCase() === username.toLowerCase() && item.role === role);
    if (!member || password !== DEMO_PASSWORD) return NextResponse.json({ error: "Invalid username, password, or selected role." }, { status: 401 });
    await createSession({ id: member.id, name: member.name, username: member.username, role: member.role, title: member.title });
    return NextResponse.json({ user: member, mode: "local" });
  }

  const db = await getDatabase();
  const user = await db.collection("users").findOne({ username: username.toLowerCase(), role, active: { $ne: false } });
  if (!user || !(await bcrypt.compare(password, String(user.passwordHash)))) return NextResponse.json({ error: "Invalid username, password, or selected role." }, { status: 401 });
  const safeUser = { id: user._id.toString(), name: user.name, username: user.username, email: user.email, role: user.role, initials: user.initials, color: user.color, title: user.title };
  await createSession({ id: safeUser.id, name: safeUser.name, username: safeUser.username, role: safeUser.role, title: safeUser.title });
  return NextResponse.json({ user: safeUser, mode: "mongodb" });
}
