import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { EXECUTIVE_TEMPLATES } from "@/lib/eip/dashboard-templates";
import { getDatabase, isMongoConfigured } from "@/lib/mongodb";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  
  if (!isMongoConfigured()) {
    return NextResponse.json({ dashboards: EXECUTIVE_TEMPLATES, mode: "local" });
  }
  
  try {
    const db = await getDatabase();
    const dashboards = await db.collection("dashboards").find({}).toArray();
    
    if (dashboards.length === 0) {
      await db.collection("dashboards").insertMany(
        EXECUTIVE_TEMPLATES.map(t => ({ ...t, updatedAt: new Date() }))
      );
      return NextResponse.json({ dashboards: EXECUTIVE_TEMPLATES, mode: "mongodb" });
    }
    
    return NextResponse.json({
      dashboards: dashboards.map(d => ({ ...d, id: d.id || d._id.toString(), _id: undefined })),
      mode: "mongodb"
    });
  } catch (err) {
    console.error("Failed to fetch dashboards from MongoDB:", err);
    return NextResponse.json({ dashboards: EXECUTIVE_TEMPLATES, mode: "fallback" });
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const dashboard = await request.json();
  if (!dashboard.id || !dashboard.name || !dashboard.widgets) {
    return NextResponse.json({ error: "Invalid dashboard payload" }, { status: 400 });
  }

  if (!isMongoConfigured()) {
    return NextResponse.json({ ok: true, mode: "local" });
  }

  try {
    const db = await getDatabase();
    await db.collection("dashboards").updateOne(
      { id: dashboard.id },
      {
        $set: {
          ...dashboard,
          updatedBy: session.id,
          updatedAt: new Date()
        },
        $setOnInsert: { createdAt: new Date() }
      },
      { upsert: true }
    );

    return NextResponse.json({ ok: true, mode: "mongodb" });
  } catch (err) {
    console.error("Failed to save dashboard to MongoDB:", err);
    return NextResponse.json({ error: "Database save error" }, { status: 500 });
  }
}
