"use client";

import { useState } from "react";
import { ChevronRight, Folder, Layers, User, FileText, CheckCircle2, AlertTriangle, Clock } from "lucide-react";
import type { Member, Task } from "@/lib/types";

interface SmartDrillDownProps {
  tasks: Task[];
  members: Member[];
}

export default function SmartDrillDown({ tasks, members }: SmartDrillDownProps) {
  const [level, setLevel] = useState<"org" | "dept" | "project" | "task" | "log">("org");
  const [selectedOrg, setSelectedOrg] = useState<string | null>(null);
  const [selectedDept, setSelectedDept] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const organizations = Array.from(new Set(tasks.map(t => t.organization)));
  const orgTasks = selectedOrg ? tasks.filter(t => t.organization === selectedOrg) : tasks;
  const categories = Array.from(new Set(orgTasks.map(t => t.category)));
  const deptTasks = selectedDept ? orgTasks.filter(t => t.category === selectedDept) : orgTasks;

  return (
    <div className="smart-drilldown-card">
      {/* Breadcrumb Hierarchy Navigation */}
      <div className="drilldown-breadcrumbs">
        <button
          className={`crumb-btn ${level === "org" ? "active" : ""}`}
          onClick={() => { setLevel("org"); setSelectedOrg(null); setSelectedDept(null); setSelectedTask(null); }}
        >
          <Layers size={14} /> Organization
        </button>
        {selectedOrg && (
          <>
            <ChevronRight size={14} className="text-slate-500" />
            <button
              className={`crumb-btn ${level === "dept" ? "active" : ""}`}
              onClick={() => { setLevel("dept"); setSelectedDept(null); setSelectedTask(null); }}
            >
              <Folder size={14} /> {selectedOrg}
            </button>
          </>
        )}
        {selectedDept && (
          <>
            <ChevronRight size={14} className="text-slate-500" />
            <button
              className={`crumb-btn ${level === "task" ? "active" : ""}`}
              onClick={() => { setLevel("task"); setSelectedTask(null); }}
            >
              <FileText size={14} /> {selectedDept} ({deptTasks.length} tasks)
            </button>
          </>
        )}
        {selectedTask && (
          <>
            <ChevronRight size={14} className="text-slate-500" />
            <button className="crumb-btn active">
              <User size={14} /> {selectedTask.issueId} Work Log
            </button>
          </>
        )}
      </div>

      {/* Drill-down Viewport */}
      <div className="drilldown-viewport">
        {level === "org" && (
          <div className="drilldown-grid">
            {organizations.map(org => {
              const oTasks = tasks.filter(t => t.organization === org);
              const completed = oTasks.filter(t => t.taskStatus === "Completed").length;
              const blocked = oTasks.filter(t => t.taskStatus === "Blocked").length;

              return (
                <div
                  key={org}
                  className="drill-node-card"
                  onClick={() => { setSelectedOrg(org); setLevel("dept"); }}
                >
                  <div className="node-head">
                    <Layers size={18} className="text-violet-400" />
                    <strong>{org}</strong>
                  </div>
                  <div className="node-stats">
                    <span>{oTasks.length} Tasks</span>
                    <span className="text-emerald-400">{completed} Done</span>
                    {blocked > 0 && <span className="text-rose-400">{blocked} Blocked</span>}
                  </div>
                  <span className="drill-hint">Click to drill down →</span>
                </div>
              );
            })}
          </div>
        )}

        {level === "dept" && (
          <div className="drilldown-grid">
            {categories.map(cat => {
              const cTasks = orgTasks.filter(t => t.category === cat);
              return (
                <div
                  key={cat}
                  className="drill-node-card"
                  onClick={() => { setSelectedDept(cat); setLevel("task"); }}
                >
                  <div className="node-head">
                    <Folder size={18} className="text-sky-400" />
                    <strong>{cat}</strong>
                  </div>
                  <div className="node-stats">
                    <span>{cTasks.length} Associated Stories</span>
                  </div>
                  <span className="drill-hint">View Tasks →</span>
                </div>
              );
            })}
          </div>
        )}

        {level === "task" && (
          <div className="drill-task-list">
            {deptTasks.map(t => (
              <div
                key={t.id}
                className="drill-task-item"
                onClick={() => { setSelectedTask(t); setLevel("log"); }}
              >
                <div className="task-left">
                  <span className={`status-icon ${t.taskStatus.toLowerCase().replace(" ", "-")}`}>
                    {t.taskStatus === "Completed" ? <CheckCircle2 size={16} /> : <Clock size={16} />}
                  </span>
                  <div>
                    <strong>{t.issueId}: {t.description}</strong>
                    <span>Owner: {t.responsibility} · Target: {t.targetDate}</span>
                  </div>
                </div>
                <span className="drill-hint">Inspect Work Logs →</span>
              </div>
            ))}
          </div>
        )}

        {level === "log" && selectedTask && (
          <div className="drill-log-detail">
            <h4>Work Log & Timesheet Details for {selectedTask.issueId}</h4>
            <div className="log-summary-box">
              <p><strong>Description:</strong> {selectedTask.description}</p>
              <p><strong>Responsibility:</strong> {selectedTask.responsibility}</p>
              <p><strong>Department:</strong> {selectedTask.organization}</p>
              <p><strong>Status:</strong> {selectedTask.taskStatus}</p>
              <p><strong>Remarks:</strong> {selectedTask.remarks || "No blocker remarks recorded."}</p>
            </div>
            <h5>Recorded Timesheet Activity</h5>
            <table className="mini-log-table">
              <thead>
                <tr>
                  <th>Log ID</th>
                  <th>Engineer</th>
                  <th>Logged Date</th>
                  <th>Hours Logged</th>
                  <th>Category</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>WL-104</td>
                  <td>{selectedTask.responsibility}</td>
                  <td>{selectedTask.date}</td>
                  <td>{selectedTask.taskStatus === "Completed" ? 8 : 5} hrs</td>
                  <td>{selectedTask.category}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
