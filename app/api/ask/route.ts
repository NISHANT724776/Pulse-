import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import type { Task } from "@/lib/types";

function taskList(items: Task[]) {
  return items.slice(0, 4).map(task => `${task.issueId} â€” ${task.description} (${task.taskStatus})`).join("\n");
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { question, tasks = [] } = await request.json() as { question: string; tasks: Task[] };
  const scoped = session.role === "admin" ? tasks : tasks.filter(task => task.ownerId === session.id);
  const query = String(question || "").toLowerCase();
  const complete = scoped.filter(task => task.taskStatus === "Completed");
  const open = scoped.filter(task => task.taskStatus !== "Completed");
  const blocked = scoped.filter(task => task.taskStatus === "Blocked");
  const inProgress = scoped.filter(task => task.taskStatus === "In Progress");
  const pending = scoped.filter(task => task.taskStatus === "Pending");
  const high = scoped.filter(task => task.customFields?.Priority === "High" && task.taskStatus !== "Completed");
  let answer: string;

  if (query.includes("blocked")) answer = blocked.length ? `You have ${blocked.length} blocked task${blocked.length === 1 ? "" : "s"}. The immediate focus should be:\n${taskList(blocked)}\n\nResolve the dependency noted in Remarks, then update the revised date.` : "There are no blocked tasks in your current scope.";
  else if (query.includes("complete") || query.includes("done")) answer = `${complete.length} of ${scoped.length} tasks are completed (${scoped.length ? Math.round(complete.length / scoped.length * 100) : 0}%).${complete.length ? `\n\nRecently completed:\n${taskList(complete)}` : ""}`;
  else if (query.includes("pending")) answer = pending.length ? `You have ${pending.length} pending task${pending.length === 1 ? "" : "s"}:\n${taskList(pending)}` : "You have no pending tasks.";
  else if (query.includes("priority") || query.includes("focus") || query.includes("next")) answer = high.length ? `Based on status and priority, focus on these first:\n${taskList(high)}\n\nStart with blocked work, then the nearest target date.` : `Your best next focus is the active work:\n${taskList([...blocked, ...inProgress, ...pending])}`;
  else if (query.includes("overdue") || query.includes("due")) { const due = open.filter(task => task.targetDate && task.targetDate <= new Date().toISOString().slice(0, 10)); answer = due.length ? `${due.length} open task${due.length === 1 ? " is" : "s are"} due or overdue:\n${taskList(due)}` : "No open tasks are currently overdue."; }
  else answer = `Here is your task pulse: ${scoped.length} total, ${complete.length} completed, ${inProgress.length} in progress, ${pending.length} pending, and ${blocked.length} blocked. Your completion rate is ${scoped.length ? Math.round(complete.length / scoped.length * 100) : 0}%.${open.length ? `\n\nRecommended focus:\n${taskList([...blocked, ...high, ...inProgress])}` : " You are all caught up."}`;
  return NextResponse.json({ answer, scope: session.role === "admin" ? "team" : "self" });
}
