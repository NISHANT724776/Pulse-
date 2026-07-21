"use client";

import { useState } from "react";
import { Activity, ArrowLeft, BarChart3, BrainCircuit, Check, CircleHelp, Zap } from "lucide-react";
import { Pie, PieChart, Cell, ResponsiveContainer } from "recharts";
import { useRouter } from "next/navigation";
import { usePulse } from "@/components/PulseContext";
import Shell from "@/components/Shell";
import { Avatar, EmptyState, PageIntro, StatusPill } from "@/components/pulse-ui";
import type { TaskStatus } from "@/lib/types";

const statusColors: Record<TaskStatus, string> = {
  Completed: "#52d6b5",
  "In Progress": "#9b7df5",
  Pending: "#f2bd68",
  Blocked: "#fb7185",
};

export default function AnalyticsPage() {
  const router = useRouter();
  const { currentUser, tasks, teamMembers, setActiveTaskId } = usePulse();
  if (!currentUser) return <Shell><div className="page-loading">Loading analytics...</div></Shell>;

  const [period, setPeriod] = useState<"This week" | "Last 30 days" | "Quarter">("This week");
  const [activeStatus, setActiveStatus] = useState<TaskStatus | "All">("All");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [activePriority, setActivePriority] = useState<string>("All");
  const [activeOwner, setActiveOwner] = useState<string>("All");

  const visibleTasks = currentUser.role === "admin" ? tasks : tasks.filter(task => task.ownerId === currentUser.id);
  const completed = visibleTasks.filter(task => task.taskStatus === "Completed").length;
  const blocked = visibleTasks.filter(task => task.taskStatus === "Blocked").length;
  const open = visibleTasks.length - completed;
  const owners = teamMembers.filter(member => member.role === "user");
  const priorities = Array.from(new Set(visibleTasks.map(task => task.customFields.Priority).filter(Boolean)));
  const statusData = (["Completed", "In Progress", "Pending", "Blocked"] as TaskStatus[]).map(name => ({ name, value: visibleTasks.filter(task => task.taskStatus === name).length, color: statusColors[name] }));
  const categories = [...new Set(visibleTasks.map(task => task.category))].map(name => ({ name, count: visibleTasks.filter(task => task.category === name).length })).sort((a, b) => b.count - a.count).slice(0, 6);
  const performance = owners.map(member => {
    const owned = visibleTasks.filter(task => task.ownerId === member.id);
    const done = owned.filter(task => task.taskStatus === "Completed").length;
    return { member, total: owned.length, done, rate: owned.length ? Math.round(done / owned.length * 100) : 0 };
  });

  const drillTasks = visibleTasks.filter(task => (activeStatus === "All" || task.taskStatus === activeStatus) && (activeCategory === "All" || task.category === activeCategory) && (activePriority === "All" || task.customFields.Priority === activePriority) && (activeOwner === "All" || task.ownerId === activeOwner));
  const activeFilters = [
    activeStatus !== "All" ? `Status: ${activeStatus}` : null,
    activeCategory !== "All" ? `Category: ${activeCategory}` : null,
    activePriority !== "All" ? `Priority: ${activePriority}` : null,
    activeOwner !== "All" ? `Owner: ${owners.find(owner => owner.id === activeOwner)?.name || "Unknown"}` : null,
  ].filter(Boolean) as string[];

  return (
    <Shell>
      <div>
        <PageIntro eyebrow="Delivery intelligence" title="Task Analytics" description={currentUser.role === "admin" ? "A live view of workload, progress and delivery risk across the team." : "Insights calculated from your own tasks and delivery history."} onBack={() => router.push("/dashboard")} />
        <section className="analytics-controls">
          <div className="analytics-control-group"><span>Time range</span><div><button className={period === "This week" ? "active" : ""} onClick={() => setPeriod("This week")}>This week</button><button className={period === "Last 30 days" ? "active" : ""} onClick={() => setPeriod("Last 30 days")}>30 days</button><button className={period === "Quarter" ? "active" : ""} onClick={() => setPeriod("Quarter")}>Quarter</button></div></div>
          <div className="analytics-control-group"><span>Priority</span><select value={activePriority} onChange={e => setActivePriority(e.target.value)}><option value="All">All</option>{priorities.map(priority => <option key={priority} value={priority}>{priority}</option>)}</select></div>
          <div className="analytics-control-group"><span>Owner</span><select value={activeOwner} onChange={e => setActiveOwner(e.target.value)}><option value="All">All</option>{owners.map(owner => <option key={owner.id} value={owner.id}>{owner.name}</option>)}</select></div>
        </section>
        <section className="filter-pill-row">{activeFilters.length > 0 ? activeFilters.map(filter => <span key={filter} className="filter-badge">{filter}</span>) : <span className="footer-hint">No active drill filters</span>}<button className="text-button" onClick={() => { setActiveStatus("All"); setActiveCategory("All"); setActivePriority("All"); setActiveOwner("All"); }}>Reset filters</button></section>
        <section className="stats-grid">
          <button className={`stat-card card-action ${activeStatus === "Completed" ? "active" : ""}`} onClick={() => setActiveStatus("Completed")}><div className="stat-icon mint"><Check size={20} /></div><div className="stat-label">Completion rate</div><div className="stat-value">{visibleTasks.length ? `${Math.round(completed / visibleTasks.length * 100)}%` : "0%"}</div><div className="stat-detail">{`${completed} tasks delivered`}</div></button>
          <button className={`stat-card card-action ${activeStatus === "In Progress" ? "active" : ""}`} onClick={() => setActiveStatus("In Progress")}><div className="stat-icon violet"><Activity size={20} /></div><div className="stat-label">Open workload</div><div className="stat-value">{open}</div><div className="stat-detail">{`${visibleTasks.filter(task => task.taskStatus === "In Progress").length} actively in progress`}</div></button>
          <button className={`stat-card card-action ${activeStatus === "Blocked" ? "active" : ""}`} onClick={() => setActiveStatus("Blocked")}><div className="stat-icon rose"><CircleHelp size={20} /></div><div className="stat-label">Delivery risk</div><div className="stat-value">{blocked}</div><div className="stat-detail">{blocked ? "Blocked tasks need action" : "No blocked tasks"}</div></button>
          <button className={`stat-card card-action ${activeCategory === "High" ? "active" : ""}`} onClick={() => setActiveCategory("High")}><div className="stat-icon blue"><Zap size={20} /></div><div className="stat-label">High priority</div><div className="stat-value">{visibleTasks.filter(task => task.customFields.Priority === "High" && task.taskStatus !== "Completed").length}</div><div className="stat-detail">Open high-priority items</div></button>
        </section>
        <section className="analytics-grid">
          <article className="panel analytics-status"><div className="section-title"><div><h2>Status distribution</h2><p>Where the current workload stands</p></div></div><div className="analytics-donut"><div className="donut"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={statusData} dataKey="value" innerRadius={54} outerRadius={74} paddingAngle={4} stroke="none">{statusData.map(item => <Cell key={item.name} fill={item.color} style={{ cursor: "pointer" }} onClick={() => setActiveStatus(item.name)} />)}</Pie></PieChart></ResponsiveContainer><div><strong>{visibleTasks.length}</strong><span>tasks</span></div></div><div className="analytics-legend">{statusData.map(item => <button key={item.name} className={activeStatus === item.name ? "active" : ""} onClick={() => setActiveStatus(item.name)}><span><i style={{ background: item.color }} />{item.name}</span><strong>{item.value}</strong></button>)}</div></div></article>
          <article className="panel"><div className="section-title"><div><h2>Work by category</h2><p>Top areas consuming team capacity</p></div></div><div className="category-analysis">{categories.map(item => <button key={item.name} className={activeCategory === item.name ? "active" : ""} onClick={() => setActiveCategory(item.name)}><div><span>{item.name}</span><strong>{item.count}</strong></div><i><b style={{ width: `${Math.max(8, item.count / Math.max(...categories.map(category => category.count)) * 100)}%`, background: "#9b7df5" }} /></i></button>)}</div></article>
        </section>
        <article className="panel analytics-drill"><div className="section-title"><div><h2>Drill into matching tasks</h2><p>{drillTasks.length} tasks match your selected filters</p></div></div><div className="analytics-task-list">{drillTasks.slice(0, 8).map(task => <button key={task.id} className="analytics-task-row" onClick={() => { setActiveTaskId(task.id); router.push("/tasks"); }}><div><strong>{task.issueId}</strong><span>{task.description}</span></div><div><StatusPill status={task.taskStatus} /><span>{task.category}</span></div><div>{task.responsibility}</div></button>)}{drillTasks.length === 0 && <EmptyState text="No tasks match the selected filters." />}</div></article>
        {currentUser.role === "admin" && <article className="panel performance-panel"><div className="section-title"><div><h2>Team delivery</h2><p>Completion by individual contributor</p></div><span className="live-inline"><i /> MongoDB live</span></div><div className="performance-table">{performance.map(item => <button key={item.member.id} className="performance-row" onClick={() => setActiveOwner(item.member.id)}><Avatar member={item.member} small /><div className="performance-name"><strong>{item.member.name}</strong><span>{item.member.title}</span></div><div className="performance-bar"><i><b style={{ width: `${item.rate}%`, background: item.member.color }} /></i><span>{item.done} of {item.total} complete</span></div><strong className="performance-rate">{item.rate}%</strong></button>)}</div></article>}
        <article className="insight-card"><span><BrainCircuit size={22} /></span><div><strong>Pulse insight</strong><p>{blocked ? `${blocked} blocked task${blocked === 1 ? " is" : "s are"} the clearest delivery risk. Resolve dependencies before pulling additional work into progress.` : `The current workload is healthy. ${completed} of ${visibleTasks.length} tasks are complete with no blocked work.`}</p></div></article>
      </div>
    </Shell>
  );
}
