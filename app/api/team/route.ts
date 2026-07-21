import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSession } from "@/lib/auth";
import { members } from "@/lib/demo-data";
import { getDatabase, isMongoConfigured } from "@/lib/mongodb";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isMongoConfigured()) return NextResponse.json({ members });
  const db = await getDatabase();
  const users = await db.collection("users").find({ active: { $ne: false } }, { projection: { passwordHash: 0 } }).sort({ role: 1, name: 1 }).toArray();
  return NextResponse.json({ members: users.map(user => ({ ...user, id: user._id.toString(), _id: undefined })) });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const input = await request.json();
  if (!input.name || !input.username || !input.password || !input.title) return NextResponse.json({ error: "Name, username, password, and title are required." }, { status: 400 });
  const initials = String(input.name).split(/\s+/).map((part: string) => part[0]).join("").slice(0, 2).toUpperCase();
  const member = { name: String(input.name).trim(), username: String(input.username).trim().toLowerCase(), email: String(input.email || `${input.username}@pulse.local`).toLowerCase(), role: "user", initials, color: input.color || "#60a5fa", title: String(input.title).trim(), active: true, createdAt: new Date() };
  if (!isMongoConfigured()) return NextResponse.json({ member: { ...member, id: crypto.randomUUID() }, mode: "local" }, { status: 201 });
  const db = await getDatabase();
  const exists = await db.collection("users").findOne({ username: member.username });
  if (exists) return NextResponse.json({ error: "That username is already in use." }, { status: 409 });
  const result = await db.collection("users").insertOne({ ...member, passwordHash: await bcrypt.hash(String(input.password), 12) });
  return NextResponse.json({ member: { ...member, id: result.insertedId.toString() } }, { status: 201 });
}
