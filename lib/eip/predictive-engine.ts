import type { Member, Task } from "@/lib/types";

export interface PredictiveAnalyticsReport {
  projectDelayRiskPct: number;
  estimatedDelayDays: number;
  sprintCompletionProbabilityPct: number;
  burnoutRiskScore: number; // 0 - 100
  recommendedDevAddition: number;
  forecastChartData: { sprint: string; actualPoints: number; predictedPoints: number }[];
}

export function computePredictiveAnalytics(tasks: Task[], members: Member[]): PredictiveAnalyticsReport {
  const total = tasks.length || 1;
  const blocked = tasks.filter(t => t.taskStatus === "Blocked").length;
  const inProgress = tasks.filter(t => t.taskStatus === "In Progress").length;

  const projectDelayRiskPct = Math.min(95, Math.round((blocked / total) * 100 * 2.5 + (inProgress / total) * 20));
  const estimatedDelayDays = blocked > 0 ? Math.round(blocked * 2.5) : 0;
  const sprintCompletionProbabilityPct = Math.max(15, 100 - projectDelayRiskPct);
  const burnoutRiskScore = Math.min(100, Math.round((total / members.length) * 15 + (blocked * 10)));

  const forecastChartData = [
    { sprint: "Sprint 22", actualPoints: 28, predictedPoints: 28 },
    { sprint: "Sprint 23", actualPoints: 32, predictedPoints: 30 },
    { sprint: "Sprint 24", actualPoints: 36, predictedPoints: 35 },
    { sprint: "Sprint 25 (FC)", actualPoints: 0, predictedPoints: 40 },
    { sprint: "Sprint 26 (FC)", actualPoints: 0, predictedPoints: 44 },
  ];

  return {
    projectDelayRiskPct,
    estimatedDelayDays,
    sprintCompletionProbabilityPct,
    burnoutRiskScore,
    recommendedDevAddition: projectDelayRiskPct > 40 ? 2 : 0,
    forecastChartData
  };
}
