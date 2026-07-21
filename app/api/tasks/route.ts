import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { initialTasks } from "@/lib/demo-data";
import { getDatabase, isMongoConfigured } from "@/lib/mongodb";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isMongoConfigured()) return NextResponse.json({ tasks: session.role === "admin" ? initialTasks : initialTasks.filter(task => task.ownerId === session.id), mode: "local" });
  const db = await getDatabase();
  const query = session.role === "admin" ? {} : { ownerId: session.id };
  const tasks = await db.collection("tasks").find(query).sort({ date: -1, createdAt: -1 }).toArray();
  return NextResponse.json({ tasks: tasks.map(task => ({ ...task, id: task.externalId || task._id.toString(), _id: undefined })) });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const task = await request.json();
  if (session.role !== "admin" && task.ownerId !== session.id) return NextResponse.json({ error: "You can only create your own tasks." }, { status: 403 });
  if (!isMongoConfigured()) return NextResponse.json({ task: { ...task, id: crypto.randomUUID() }, mode: "local" }, { status: 201 });
  const db = await getDatabase();
  const result = await db.collection("tasks").insertOne({ ...task, externalId: task.id || crypto.randomUUID(), createdAt: new Date(), updatedAt: new Date() });
  return NextResponse.json({ task: { ...task, id: result.insertedId.toString() } }, { status: 201 });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id, changes } = await request.json();
  if (!isMongoConfigured()) return NextResponse.json({ ok: true, mode: "local" });
  const db = await getDatabase();
  const existing = await db.collection("tasks").findOne({ _id: new (await import("mongodb")).ObjectId(id) });
  if (!existing || (session.role !== "admin" && existing.ownerId !== session.id)) return NextResponse.json({ error: "Task not found" }, { status: 404 });
  const allowed = ["date","issueId","description","category","specStatus","responsibility","taskStatus","organization","targetDate","revisedDate","actualDate","remarks","customFields","comments","attachments","activity"];
  const safeChanges = Object.fromEntries(Object.entries(changes || {}).filter(([key]) => allowed.includes(key)));
  await db.collection("tasks").updateOne({ _id: existing._id }, { $set: { ...safeChanges, updatedAt: new Date() } });
  return NextResponse.json({ ok: true });
}

export async function PUT(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { tasks = [] } = await request.json();
  const scoped = session.role === "admin" ? tasks : tasks.filter((task: { ownerId: string }) => task.ownerId === session.id);
  if (!isMongoConfigured()) return NextResponse.json({ synced: scoped.length, mode: "local" });
  const db = await getDatabase();
  if (scoped.length) await db.collection("tasks").bulkWrite(scoped.map((task: Record<string, unknown>) => {
    const { id, _id, ...document } = task;
    return { updateOne: { filter: { externalId: String(id) }, update: { $set: { ...document, externalId: String(id), updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } }, upsert: true } };
  }));
  return NextResponse.json({ synced: scoped.length });
}