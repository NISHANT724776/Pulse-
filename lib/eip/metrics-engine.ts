import type { Member, Task } from "@/lib/types";

export interface EngineeringMetrics {
  sprintVelocity: number;
  avgCycleTimeDays: number;
  avgLeadTimeDays: number;
  storyPointsCompleted: number;
  bugDensity: number;
  productivityScore: number;
  blockedTaskRatio: number;
  focusTimeHours: number;
  meetingTimeHours: number;
  idleTimeHours: number;
  capacityUtilizationPct: number;
  teamWorkload: { memberName: string; taskCount: number; completedCount: number; loadPct: number }[];
}

export function calculateEngineeringMetrics(tasks: Task[], teamMembers: Member[]): EngineeringMetrics {
  const totalTasks = tasks.length || 1;
  const completedTasks = tasks.filter(t => t.taskStatus === "Completed");
  const blockedTasks = tasks.filter(t => t.taskStatus === "Blocked");

  // Story points approximation (3 pts per task average)
  const storyPointsCompleted = completedTasks.length * 3;
  const sprintVelocity = storyPointsCompleted;

  // Cycle time estimation (difference between targetDate and date)
  let totalCycleDays = 0;
  completedTasks.forEach(t => {
    const start = new Date(t.date).getTime();
    const target = new Date(t.targetDate || t.date).getTime();
    const diff = Math.max(1, Math.round((target - start) / (1000 * 60 * 60 * 24)));
    totalCycleDays += diff;
  });
  const avgCycleTimeDays = completedTasks.length > 0 ? parseFloat((totalCycleDays / completedTasks.length).toFixed(1)) : 2.5;
  const avgLeadTimeDays = parseFloat((avgCycleTimeDays * 1.2).toFixed(1));

  // Bug density (defects / tasks)
  const bugTasks = tasks.filter(t => t.category.toLowerCase().includes("uat") || t.remarks.toLowerCase().includes("bug") || t.remarks.toLowerCase().includes("defect"));
  const bugDensity = parseFloat(((bugTasks.length / totalTasks) * 100).toFixed(1));

  // Productivity score (0 - 100 formula based on completed vs blocked)
  const completionRatio = completedTasks.length / totalTasks;
  const blockedRatio = blockedTasks.length / totalTasks;
  const productivityScore = Math.min(100, Math.max(0, Math.round((completionRatio * 80) + (20 - blockedRatio * 20))));

  // Time allocations
  const focusTimeHours = completedTasks.length * 6 + tasks.filter(t => t.taskStatus === "In Progress").length * 4;
  const meetingTimeHours = totalTasks * 1.5;
  const idleTimeHours = blockedTasks.length * 3;

  // Capacity utilization
  const capacityUtilizationPct = Math.min(100, Math.round(((focusTimeHours + meetingTimeHours) / (teamMembers.length * 40)) * 100));

  // Team workload distribution
  const teamWorkload = teamMembers.map(m => {
    const mTasks = tasks.filter(t => t.ownerId === m.id || t.responsibility === m.name);
    const mCompleted = mTasks.filter(t => t.taskStatus === "Completed").length;
    const loadPct = Math.min(100, Math.round((mTasks.length / totalTasks) * 100 * teamMembers.length));
    return {
      memberName: m.name,
      taskCount: mTasks.length,
      completedCount: mCompleted,
      loadPct
    };
  });

  return {
    sprintVelocity,
    avgCycleTimeDays,
    avgLeadTimeDays,
    storyPointsCompleted,
    bugDensity,
    productivityScore,
    blockedTaskRatio: parseFloat((blockedRatio * 100).toFixed(1)),
    focusTimeHours,
    meetingTimeHours,
    idleTimeHours,
    capacityUtilizationPct,
    teamWorkload
  };
}
