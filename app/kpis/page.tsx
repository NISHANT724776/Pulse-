"use client";

import { useState } from "react";
import {
  Activity,
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Clock,
  Filter,
  Layers,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Users
} from "lucide-react";
import Shell from "@/components/Shell";
import { usePulse } from "@/components/PulseContext";
import { PageIntro } from "@/components/pulse-ui";
import { calculateEngineeringMetrics } from "@/lib/eip/metrics-engine";
import { evaluateKPIs } from "@/lib/eip/kpi-engine";
import SmartDrillDown from "@/components/eip/SmartDrillDown";

export default function KPICenterPage() {
  const { tasks, teamMembers } = usePulse();
  const [timeline, setTimeline] = useState<"sprint" | "weekly" | "monthly" | "quarterly">("sprint");
  const [selectedOrgFilter, setSelectedOrgFilter] = useState("All");

  const orgList = ["All", ...Array.from(new Set(tasks.map(t => t.organization)))];
  const filteredTasks = selectedOrgFilter === "All" ? tasks : tasks.filter(t => t.organization === selectedOrgFilter);

  const metrics = calculateEngineeringMetrics(filteredTasks, teamMembers);
  const kpis = evaluateKPIs(filteredTasks, teamMembers);

  return (
    <Shell>
      <div className="kpi-center-page">
        <PageIntro
          eyebrow="Engineering Analytics & KPI Command Center"
          title="KPI & Metrics Center"
          description="Monitor team velocity, cycle time, bug density, capacity utilization, configure automated KPIs, and drill down from Organization level down to task work logs."
        />

        {/* Global Interactive Filter Bar */}
        <div className="kpi-filter-bar">
          <div className="filter-item">
            <Filter size={15} /> <span>Organization Scope:</span>
            <select value={selectedOrgFilter} onChange={e => setSelectedOrgFilter(e.target.value)}>
              {orgList.map(o => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>
          <div className="filter-item">
            <Clock size={15} /> <span>Timeline Horizon:</span>
            <div className="timeline-pills">
              {(["sprint", "weekly", "monthly", "quarterly"] as const).map(t => (
                <button
                  key={t}
                  className={`time-pill ${timeline === t ? "active" : ""}`}
                  onClick={() => setTimeline(t)}
                >
                  {t.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Configured KPI Cards Grid */}
        <div className="kpi-grid">
          {kpis.map(kpi => (
            <div key={kpi.id} className={`kpi-card ${kpi.status.toLowerCase().replace(" ", "-")}`}>
              <div className="kpi-card-head">
                <span className="kpi-cat">{kpi.category}</span>
                <span className={`kpi-status-badge ${kpi.status.toLowerCase().replace(" ", "-")}`}>
                  {kpi.status}
                </span>
              </div>
              <div className="kpi-body">
                <h3>{kpi.name}</h3>
                <div className="val-row">
                  <span className="kpi-val">{kpi.currentValue}</span>
                  <span className="kpi-target">Target: {kpi.targetValue}</span>
                </div>
                <p>{kpi.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Engineering Analytics Deep Dive */}
        <div className="metrics-section-grid">
          {/* Engineering Metrics Panel */}
          <div className="metrics-card">
            <div className="card-head">
              <Activity size={18} className="text-violet-400" />
              <h3>Engineering Velocity & Cycle Metrics</h3>
            </div>
            <div className="metrics-list">
              <div className="metric-row">
                <span>Sprint Velocity</span>
                <strong>{metrics.sprintVelocity} Story Points</strong>
              </div>
              <div className="metric-row">
                <span>Average Cycle Time</span>
                <strong>{metrics.avgCycleTimeDays} Days / Task</strong>
              </div>
              <div className="metric-row">
                <span>Average Lead Time</span>
                <strong>{metrics.avgLeadTimeDays} Days</strong>
              </div>
              <div className="metric-row">
                <span>Bug Density Rate</span>
                <strong className={metrics.bugDensity > 10 ? "text-rose-400" : "text-emerald-400"}>
                  {metrics.bugDensity}%
                </strong>
              </div>
              <div className="metric-row">
                <span>Productivity Index</span>
                <strong className="text-violet-400">{metrics.productivityScore} / 100</strong>
              </div>
            </div>
          </div>

          {/* Time Allocation & Capacity Panel */}
          <div className="metrics-card">
            <div className="card-head">
              <Clock size={18} className="text-sky-400" />
              <h3>Capacity Utilization & Time Allocation</h3>
            </div>
            <div className="time-bars">
              <div className="time-bar-group">
                <div className="bar-label">
                  <span>Focus Coding Time ({metrics.focusTimeHours} hrs)</span>
                  <span>{Math.round((metrics.focusTimeHours / (metrics.focusTimeHours + metrics.meetingTimeHours + metrics.idleTimeHours)) * 100)}%</span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill bg-emerald-500" style={{ width: `${Math.round((metrics.focusTimeHours / (metrics.focusTimeHours + metrics.meetingTimeHours + metrics.idleTimeHours)) * 100)}%` }} />
                </div>
              </div>

              <div className="time-bar-group">
                <div className="bar-label">
                  <span>Meeting Time ({metrics.meetingTimeHours} hrs)</span>
                  <span>{Math.round((metrics.meetingTimeHours / (metrics.focusTimeHours + metrics.meetingTimeHours + metrics.idleTimeHours)) * 100)}%</span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill bg-sky-500" style={{ width: `${Math.round((metrics.meetingTimeHours / (metrics.focusTimeHours + metrics.meetingTimeHours + metrics.idleTimeHours)) * 100)}%` }} />
                </div>
              </div>

              <div className="time-bar-group">
                <div className="bar-label">
                  <span>Blockers & Idle Time ({metrics.idleTimeHours} hrs)</span>
                  <span>{Math.round((metrics.idleTimeHours / (metrics.focusTimeHours + metrics.meetingTimeHours + metrics.idleTimeHours)) * 100)}%</span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill bg-rose-500" style={{ width: `${Math.round((metrics.idleTimeHours / (metrics.focusTimeHours + metrics.meetingTimeHours + metrics.idleTimeHours)) * 100)}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Smart Hierarchy Drill Down Component */}
        <div className="drilldown-section">
          <h3>Smart Organizational Hierarchy Drill Down</h3>
          <SmartDrillDown tasks={filteredTasks} members={teamMembers} />
        </div>
      </div>
    </Shell>
  );
}
