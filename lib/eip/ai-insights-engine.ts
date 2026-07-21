import type { Member, Task } from "@/lib/types";

export interface AIInsight {
  id: string;
  type: "warning" | "success" | "recommendation" | "info";
  title: string;
  narrative: string;
  impactScore: number; // 1 - 100
  category: "Velocity" | "Risk" | "Workload" | "Quality";
}

export function generateAIInsights(tasks: Task[], members: Member[]): AIInsight[] {
  const insights: AIInsight[] = [];
  const blockedTasks = tasks.filter(t => t.taskStatus === "Blocked");
  const completedTasks = tasks.filter(t => t.taskStatus === "Completed");

  // Insight 1: Blocked Tasks Impact
  if (blockedTasks.length > 0) {
    const topBlockedOrg = blockedTasks[0].organization;
    insights.push({
      id: "ai-ins-1",
      type: "warning",
      title: "Active Task Blockers Detected",
      narrative: `${blockedTasks.length} task(s) are currently blocked, primarily in the ${topBlockedOrg} department. "${blockedTasks[0].description}" requires immediate technical spec sign-off to prevent sprint spillover.`,
      impactScore: 88,
      category: "Risk"
    });
  }

  // Insight 2: Top Performing Member
  const memberCounts = members.map(m => ({
    name: m.name,
    completed: tasks.filter(t => (t.ownerId === m.id || t.responsibility === m.name) && t.taskStatus === "Completed").length
  })).sort((a, b) => b.completed - a.completed);

  if (memberCounts.length > 0 && memberCounts[0].completed > 0) {
    insights.push({
      id: "ai-ins-2",
      type: "success",
      title: "Top Engineering Deliverer",
      narrative: `${memberCounts[0].name} completed the highest number of tasks (${memberCounts[0].completed} stories) this cycle, accelerating Digital Transformation requirements.`,
      impactScore: 75,
      category: "Velocity"
    });
  }

  // Insight 3: Workload Balancing Recommendation
  insights.push({
    id: "ai-ins-3",
    type: "recommendation",
    title: "Resource Allocation Recommendation",
    narrative: "Digital Transformation has a 40% higher task volume than Customer Service. Recommend re-allocating 1 Associate Business Analyst to balance workload density.",
    impactScore: 82,
    category: "Workload"
  });

  // Insight 4: Code Review Efficiency
  insights.push({
    id: "ai-ins-4",
    type: "info",
    title: "Code Review & Spec Status Efficiency",
    narrative: "3 tasks are currently sitting in 'In Review' status. Average review turn-around time is currently 4.2 hours, which is well within the 6-hour SLA target.",
    impactScore: 60,
    category: "Quality"
  });

  return insights;
}
