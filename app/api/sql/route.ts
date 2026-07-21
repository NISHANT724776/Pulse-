import { NextResponse } from "next/server";
import { executeSQLQuery } from "@/lib/eip/sql-engine";
import { initialTasks, members } from "@/lib/demo-data";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { query, tasks: reqTasks, members: reqMembers } = body;

    const targetTasks = Array.isArray(reqTasks) && reqTasks.length > 0 ? reqTasks : initialTasks;
    const targetMembers = Array.isArray(reqMembers) && reqMembers.length > 0 ? reqMembers : members;

    const result = executeSQLQuery(query || "", targetTasks, targetMembers);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request payload or internal error." },
      { status: 400 }
    );
  }
}
