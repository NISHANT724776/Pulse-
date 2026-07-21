"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import type { WidgetConfig } from "@/lib/eip/dashboard-templates";
import type { Task } from "@/lib/types";

interface WidgetRendererProps {
  widget: WidgetConfig;
  tasks: Task[];
  onFilterChange?: (filterKey: string, value: string) => void;
}

const COLORS = ["#9f7aea", "#38bdf8", "#4ade80", "#fbbf24", "#f43f5e", "#a855f7", "#60a5fa", "#34d399"];

export default function WidgetRenderer({ widget, tasks, onFilterChange }: WidgetRendererProps) {
  // Dynamic grouping based on dataKey (default: organization, category, taskStatus, responsibility)
  const groupByCol = (widget.dataKey && widget.dataKey !== "custom" && widget.dataKey !== "project_health" && widget.dataKey !== "completion_rate" && widget.dataKey !== "sprint_velocity" && widget.dataKey !== "productivity_score") 
    ? widget.dataKey 
    : "organization";

  const groupKeys = Array.from(new Set(tasks.map(t => String((t as unknown as Record<string, unknown>)[groupByCol] || "Unassigned"))));
  const dynamicData = groupKeys.map(key => {
    const matchingTasks = tasks.filter(t => String((t as unknown as Record<string, unknown>)[groupByCol] || "Unassigned") === key);
    const completed = matchingTasks.filter(t => t.taskStatus === "Completed").length;
    const blocked = matchingTasks.filter(t => t.taskStatus === "Blocked").length;
    return {
      name: key,
      value: matchingTasks.length,
      count: matchingTasks.length,
      completed,
      blocked,
      storyPoints: matchingTasks.length * 3
    };
  });

  const totalTasks = tasks.length || 1;
  const completedTasks = tasks.filter(t => t.taskStatus === "Completed").length;
  const blockedTasks = tasks.filter(t => t.taskStatus === "Blocked").length;
  const completionPct = Math.round((completedTasks / totalTasks) * 100);

  switch (widget.type) {
    case "card":
      return (
        <div className="bi-widget-body card-widget">
          <span className="card-lbl">{widget.title}</span>
          <strong className="card-big-val text-emerald-400">
            {completedTasks} / {totalTasks} Completed
          </strong>
          <span className="card-sub">{completionPct}% Sprint Velocity Rate</span>
        </div>
      );

    case "kpi":
      return (
        <div className="bi-widget-body kpi-widget">
          <span className="card-lbl">{widget.title}</span>
          <strong className="card-big-val">
            {widget.dataKey === "completion_rate" ? `${completionPct}%` : `${completedTasks * 3} pts`}
          </strong>
          <span className={completionPct >= 75 ? "text-emerald-400 text-xs" : "text-amber-400 text-xs"}>
            {completionPct >= 75 ? "↑ On Track (Target: 80%)" : "⚠ Attention Required"}
          </span>
        </div>
      );

    case "bar":
      return (
        <div className="bi-widget-body chart-widget">
          <ResponsiveContainer width="100%" height={175}>
            <BarChart data={dynamicData} onClick={e => e && e.activeLabel && onFilterChange?.(groupByCol, String(e.activeLabel))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip contentStyle={{ background: "#0f172a", borderColor: "#334155", color: "#f8fafc" }} />
              <Bar dataKey="count" name="Total Tasks" fill="#9f7aea" radius={[4, 4, 0, 0]} />
              <Bar dataKey="completed" name="Completed" fill="#4ade80" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      );

    case "line":
      return (
        <div className="bi-widget-body chart-widget">
          <ResponsiveContainer width="100%" height={175}>
            <LineChart data={dynamicData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip contentStyle={{ background: "#0f172a", borderColor: "#334155", color: "#f8fafc" }} />
              <Line type="monotone" dataKey="storyPoints" name="Story Points" stroke="#38bdf8" strokeWidth={3} />
              <Line type="monotone" dataKey="completed" name="Completed" stroke="#4ade80" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      );

    case "area":
      return (
        <div className="bi-widget-body chart-widget">
          <ResponsiveContainer width="100%" height={175}>
            <AreaChart data={dynamicData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip contentStyle={{ background: "#0f172a", borderColor: "#334155", color: "#f8fafc" }} />
              <Area type="monotone" dataKey="count" stroke="#a855f7" fill="#a855f7" fillOpacity={0.3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      );

    case "donut":
    case "pie":
      return (
        <div className="bi-widget-body chart-widget">
          <ResponsiveContainer width="100%" height={175}>
            <PieChart>
              <Pie
                data={dynamicData}
                cx="50%"
                cy="50%"
                innerRadius={widget.type === "donut" ? 45 : 0}
                outerRadius={75}
                paddingAngle={4}
                dataKey="value"
                onClick={e => e && e.name && onFilterChange?.(groupByCol, String(e.name))}
              >
                {dynamicData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: "#0f172a", borderColor: "#334155", color: "#f8fafc" }} />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      );

    case "radar":
      return (
        <div className="bi-widget-body chart-widget">
          <ResponsiveContainer width="100%" height={175}>
            <RadarChart cx="50%" cy="50%" outerRadius={65} data={dynamicData}>
              <PolarGrid stroke="#334155" />
              <PolarAngleAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
              <Radar name="Volume" dataKey="value" stroke="#9f7aea" fill="#9f7aea" fillOpacity={0.4} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      );

    case "gauge":
      return (
        <div className="bi-widget-body gauge-widget">
          <div className="gauge-circle">
            <span className="gauge-val">{completionPct}%</span>
            <span className="gauge-lbl">{widget.title}</span>
          </div>
        </div>
      );

    case "scatter":
      return (
        <div className="bi-widget-body chart-widget">
          <ResponsiveContainer width="100%" height={175}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="count" name="Task Volume" stroke="#94a3b8" fontSize={11} />
              <YAxis dataKey="completed" name="Completed" stroke="#94a3b8" fontSize={11} />
              <Tooltip cursor={{ strokeDasharray: "3 3" }} contentStyle={{ background: "#0f172a" }} />
              <Scatter name="Departments" data={dynamicData} fill="#38bdf8" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      );

    case "matrix":
    default:
      return (
        <div className="bi-widget-body matrix-widget">
          <table className="widget-matrix-table">
            <thead>
              <tr>
                <th>Issue ID</th>
                <th>Category</th>
                <th>Owner</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {tasks.slice(0, 5).map(t => (
                <tr key={t.id} onClick={() => onFilterChange?.("taskStatus", t.taskStatus)} className="cursor-pointer">
                  <td><strong>{t.issueId}</strong></td>
                  <td>{t.category}</td>
                  <td>{t.responsibility}</td>
                  <td>
                    <span className={`status-badge ${t.taskStatus.toLowerCase().replace(" ", "-")}`}>
                      {t.taskStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}
