export interface WidgetConfig {
  id: string;
  type:
    | "card"
    | "kpi"
    | "bar"
    | "line"
    | "area"
    | "pie"
    | "donut"
    | "matrix"
    | "heatmap"
    | "gauge"
    | "radar"
    | "scatter"
    | "treemap"
    | "timeline";
  title: string;
  w: number; // width col span (1 - 4)
  h: number; // height row span
  dataKey: string;
}

export interface DashboardLayout {
  id: string;
  name: string;
  role: "CEO" | "CTO" | "Engineering" | "Manager" | "Project";
  description: string;
  widgets: WidgetConfig[];
}

export const EXECUTIVE_TEMPLATES: DashboardLayout[] = [
  {
    id: "ceo-dashboard",
    name: "CEO Executive Overview",
    role: "CEO",
    description: "High-level strategic operational performance, organizational health, and key productivity indicators.",
    widgets: [
      { id: "w1", type: "card", title: "Active Projects Health", w: 1, h: 1, dataKey: "project_health" },
      { id: "w2", type: "kpi", title: "Task Completion %", w: 1, h: 1, dataKey: "completion_rate" },
      { id: "w3", type: "kpi", title: "Sprint Velocity", w: 1, h: 1, dataKey: "sprint_velocity" },
      { id: "w4", type: "gauge", title: "Productivity Index", w: 1, h: 1, dataKey: "productivity_score" },
      { id: "w5", type: "bar", title: "Organization Task Breakdown", w: 2, h: 2, dataKey: "org_breakdown" },
      { id: "w6", type: "line", title: "Sprint Trend Progress", w: 2, h: 2, dataKey: "sprint_trend" },
    ]
  },
  {
    id: "cto-dashboard",
    name: "CTO Engineering Intelligence",
    role: "CTO",
    description: "Engineering velocity, code review efficiency, bug density, and developer capacity utilization.",
    widgets: [
      { id: "w10", type: "kpi", title: "Avg Cycle Time", w: 1, h: 1, dataKey: "cycle_time" },
      { id: "w11", type: "kpi", title: "Bug Density Rate", w: 1, h: 1, dataKey: "bug_density" },
      { id: "w12", type: "kpi", title: "Capacity Utilization", w: 1, h: 1, dataKey: "capacity_util" },
      { id: "w13", type: "kpi", title: "Code Review Time", w: 1, h: 1, dataKey: "review_time" },
      { id: "w14", type: "donut", title: "Task Status Distribution", w: 2, h: 2, dataKey: "status_distribution" },
      { id: "w15", type: "radar", title: "Team Skill & Output Radar", w: 2, h: 2, dataKey: "skill_radar" },
    ]
  },
  {
    id: "engineering-dashboard",
    name: "Engineering & Sprint Operations",
    role: "Engineering",
    description: "Sprint backlog, blocked tasks, category distribution, and developer work allocation.",
    widgets: [
      { id: "w20", type: "bar", title: "Category Breakdown", w: 2, h: 2, dataKey: "category_breakdown" },
      { id: "w21", type: "heatmap", title: "Workload Heatmap", w: 2, h: 2, dataKey: "workload_heatmap" },
      { id: "w22", type: "matrix", title: "Task Allocation Matrix", w: 4, h: 2, dataKey: "task_matrix" },
    ]
  }
];
