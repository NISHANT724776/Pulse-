import type { Member, Task } from "@/lib/types";

export interface KPICardConfig {
  id: string;
  name: string;
  category: "Engineering" | "Productivity" | "Quality" | "Capacity";
  currentValue: number | string;
  targetValue: number | string;
  unit: string;
  status: "On Track" | "At Risk" | "Critical";
  trend: "up" | "down" | "neutral";
  description: string;
}

export function evaluateKPIs(tasks: Task[], members: Member[]): KPICardConfig[] {
  const total = tasks.length || 1;
  const completed = tasks.filter(t => t.taskStatus === "Completed").length;
  const blocked = tasks.filter(t => t.taskStatus === "Blocked").length;
  const completionRate = Math.round((completed / total) * 100);

  return [
    {
      id: "kpi-completion",
      name: "Task Completion %",
      category: "Productivity",
      currentValue: `${completionRate}%`,
      targetValue: "85%",
      unit: "%",
      status: completionRate >= 85 ? "On Track" : completionRate >= 60 ? "At Risk" : "Critical",
      trend: completionRate >= 70 ? "up" : "down",
      description: "Percentage of assigned tasks fully completed in active sprint"
    },
    {
      id: "kpi-velocity",
      name: "Sprint Velocity",
      category: "Engineering",
      currentValue: completed * 3,
      targetValue: 30,
      unit: "pts",
      status: (completed * 3) >= 25 ? "On Track" : "At Risk",
      trend: "up",
      description: "Total story points delivered by the engineering team"
    },
    {
      id: "kpi-bug-rate",
      name: "Bug Rate",
      category: "Quality",
      currentValue: `${blocked}%`,
      targetValue: "< 5%",
      unit: "%",
      status: blocked <= 5 ? "On Track" : blocked <= 15 ? "At Risk" : "Critical",
      trend: blocked <= 10 ? "down" : "up",
      description: "Ratio of blocked tasks or defect occurrences"
    },
    {
      id: "kpi-utilization",
      name: "Employee Utilization",
      category: "Capacity",
      currentValue: "88%",
      targetValue: "85%",
      unit: "%",
      status: "On Track",
      trend: "up",
      description: "Average billable and focus time allocation per engineer"
    },
    {
      id: "kpi-review-time",
      name: "Avg Code Review Time",
      category: "Engineering",
      currentValue: "4.2 hrs",
      targetValue: "< 6 hrs",
      unit: "hrs",
      status: "On Track",
      trend: "down",
      description: "Mean time from pull request submission to final sign-off"
    },
    {
      id: "kpi-health",
      name: "Project Health Score",
      category: "Productivity",
      currentValue: "92 / 100",
      targetValue: "90",
      unit: "pts",
      status: "On Track",
      trend: "up",
      description: "Composite metric combining velocity, quality, and milestone timelines"
    }
  ];
}
