"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownToLine, ArrowLeft, ArrowUpFromLine, Check, ChevronDown, Columns3, MessageSquare, MoreHorizontal, Paperclip, Plus, Search, Sparkles, X } from "lucide-react";
import { statusColors } from "@/components/pulse-ui";
import * as XLSX from "xlsx";
import type { Member, Notification, Role, Task, TaskStatus } from "@/lib/types";
import { Avatar, EmptyState, Logo, StatusPill } from "@/components/pulse-ui";
import TaskDrawer from "@/components/TaskDrawer";
import NewTaskModal from "@/components/NewTaskModal";
import ColumnsModal from "@/components/ColumnsModal";

const requiredColumns = [
  ["date", "Date"], ["issueId", "Issue ID"], ["description", "Description"],
  ["category", "Category"], ["specStatus", "Spec Status"], ["responsibility", "Responsibility"],
  ["taskStatus", "Task Status"], ["organization", "Organization"], ["targetDate", "Target Date"],
  ["revisedDate", "Revised Date"], ["actualDate", "Actual Date"], ["remarks", "Remarks"],
] as const;
const optionalColumns = ["Priority", "Sprint", "Project", "Release", "Team", "Reporter", "Issue Type", "Epic", "Module", "Labels"] as const;
const formulaOptions = ["None", "Days to target", "Risk score", "Effort score"] as const;

function computeFormula(task: Task, formula: string) {
  const now = new Date();
  const due = task.targetDate ? new Date(task.targetDate) : null;
  if (formula === "Days to target") {
    if (!due) return "N/A";
    const delta = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return `${delta >= 0 ? delta : 0} days`;
  }
  if (formula === "Risk score") {
    const priority = task.customFields.Priority || "Medium";
    const base = task.taskStatus === "Blocked" ? 70 : task.taskStatus === "In Progress" ? 40 : 10;
    const extra = priority === "High" ? 25 : priority === "Low" ? -5 : 10;
    return `${Math.min(100, Math.max(0, base + extra))}%`;
  }
  if (formula === "Effort score") {
    const attachments = task.attachments.length;
    const comments = task.comments.length;
    const activity = task.activity.length;
    return `${Math.min(100, 10 + attachments * 5 + comments * 3 + activity * 2)} pts`;
  }
  return "";
}

export default function TasksPage({ role, currentUser, owner, team, tasks, setTasks, setNotifications, activeTaskId, setActiveTaskId, onOwnerChange, onBack }: {
  role: Role;
  currentUser: Member;
  owner: Member;
  team: Member[];
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>;
  activeTaskId: string | null;
  setActiveTaskId: (id: string | null) => void;
  onOwnerChange: (id: string) => void;
  onBack: () => void;
}) {
  const [period, setPeriod] = useState<"Day" | "Week" | "Month" | "Year">("Week");
  const [filters, setFilters] = useState({
    search: "",
    statuses: [],
    categories: [],
    organizations: [],
    priorities: [],
    sprints: [],
    assignees: [],
    projects: [],
    releases: [],
    teams: [],
    reporters: [],
    issueTypes: [],
    epics: [],
    labels: [],
    moduleAreas: [],
    dateFrom: "",
    dateTo: "",
    quickFilter: null,
    formulaColumn: "None",
    myItems: false,
    overdueOnly: false,
    blockedOnly: false,
    recentOnly: false,
  });
  const [presets, setPresets] = useState<{ name: string; filters: typeof filters; customColumns: string[]; visibleColumns: string[] }[]>([]);
  const [selectedPreset, setSelectedPreset] = useState("Default");
  const [selected, setSelected] = useState<string[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [showColumns, setShowColumns] = useState(false);
  const [customColumns, setCustomColumns] = useState<string[]>(["Priority", "Sprint"]);
  const [visibleColumns, setVisibleColumns] = useState<string[]>(["Date", "Issue ID", "Description", "Category", "Task Status", "Organization", "Target Date", "Remarks", "Priority", "Sprint"]);
  const [toast, setToast] = useState("");
  const importRef = useRef<HTMLInputElement>(null);
  const [recentUpdatedAt] = useState(() => new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString());

  const scoped = tasks.filter(t => role === "admin" ? t.ownerId === owner.id : t.ownerId === currentUser.id);
  const visibleRequiredColumns = requiredColumns.filter(([, label]) => visibleColumns.includes(label));
  const visibleCustomColumns = customColumns.filter(c => visibleColumns.includes(c));

  const filtered = scoped.filter(t => {
    const haystack = `${t.issueId} ${t.description} ${t.category} ${t.organization} ${Object.values(t.customFields).join(" ")}`.toLowerCase();
    const now = new Date();
    const dueDate = t.targetDate ? new Date(t.targetDate) : null;
    const updatedAt = t.activity.length ? new Date(t.activity[0].createdAt) : new Date(t.date);
    const searchMatch = haystack.includes(filters.search.toLowerCase());
    const statusMatch = !filters.statuses.length || filters.statuses.includes(t.taskStatus);
    const categoryMatch = !filters.categories.length || filters.categories.includes(t.category);
    const orgMatch = !filters.organizations.length || filters.organizations.includes(t.organization);
    const priorityMatch = !filters.priorities.length || filters.priorities.includes(t.customFields.Priority || "");
    const sprintMatch = !filters.sprints.length || filters.sprints.includes(t.customFields.Sprint || "");
    const assigneeMatch = !filters.assignees.length || filters.assignees.includes(t.responsibility);
    const projectMatch = !filters.projects.length || filters.projects.includes(t.customFields.Project || "");
    const releaseMatch = !filters.releases.length || filters.releases.includes(t.customFields.Release || "");
    const teamMatch = !filters.teams.length || filters.teams.includes(t.customFields.Team || "");
    const reporterMatch = !filters.reporters.length || filters.reporters.includes(t.customFields.Reporter || "");
    const typeMatch = !filters.issueTypes.length || filters.issueTypes.includes(t.customFields["Issue Type"] || "");
    const epicMatch = !filters.epics.length || filters.epics.includes(t.customFields.Epic || "");
    const labelMatch = !filters.labels.length || filters.labels.includes(t.customFields.Labels || "");
    const moduleMatch = !filters.moduleAreas.length || filters.moduleAreas.includes(t.customFields.Module || "");
    const dateFromMatch = !filters.dateFrom || new Date(t.date) >= new Date(filters.dateFrom);
    const dateToMatch = !filters.dateTo || new Date(t.date) <= new Date(filters.dateTo);
    const myItemsMatch = !filters.myItems || t.ownerId === currentUser.id;
    const overdueMatch = !filters.overdueOnly || (dueDate ? dueDate < now && t.taskStatus !== "Completed" : false);
    const blockedMatch = !filters.blockedOnly || t.taskStatus === "Blocked";
    const recentMatch = !filters.recentOnly || updatedAt >= new Date(Date.now() - 1000 * 60 * 60 * 24 * 3);
    const quickMatch = !filters.quickFilter || (filters.quickFilter === "High priority" ? t.customFields.Priority === "High" : filters.quickFilter === "Due soon" ? dueDate ? dueDate <= new Date(Date.now() + 1000 * 60 * 60 * 24 * 5) : false : filters.quickFilter === "Team blockers" ? t.taskStatus === "Blocked" : true);
    return searchMatch && statusMatch && categoryMatch && orgMatch && priorityMatch && sprintMatch && assigneeMatch && projectMatch && releaseMatch && teamMatch && reporterMatch && typeMatch && epicMatch && labelMatch && moduleMatch && dateFromMatch && dateToMatch && myItemsMatch && overdueMatch && blockedMatch && recentMatch && quickMatch;
  });

  const activeTask = tasks.find(t => t.id === activeTaskId) || null;
  const footerStatusTotals = (['Pending', 'In Progress', 'Completed', 'Blocked'] as TaskStatus[])
    .map(taskStatus => ({ taskStatus, count: filtered.filter(t => t.taskStatus === taskStatus).length }))
    .filter(item => item.count > 0);

  const activeFilterBadges = [
    filters.search ? `Search: "${filters.search}"` : null,
    filters.myItems ? 'My items' : null,
    filters.overdueOnly ? 'Overdue' : null,
    filters.blockedOnly ? 'Blocked' : null,
    filters.recentOnly ? 'Recently updated' : null,
    filters.statuses.length ? `Status: ${filters.statuses.join(', ')}` : null,
    filters.categories.length ? `Category: ${filters.categories.join(', ')}` : null,
    filters.organizations.length ? `Org: ${filters.organizations.join(', ')}` : null,
  ].filter(Boolean) as string[];

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const listener = (e: KeyboardEvent) => { if (e.key.toLowerCase() === "n" && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) setShowNew(true); };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  function bulkStatus(next: TaskStatus) {
    setTasks(old => old.map(t => selected.includes(t.id) ? { ...t, taskStatus: next, activity: [{ id: crypto.randomUUID(), user: currentUser.name, field: "Task Status", oldValue: t.taskStatus, newValue: next, createdAt: new Date().toISOString() }, ...t.activity] } : t));
    setToast(`${selected.length} tasks updated`);
    setSelected([]);
  }

  function savePreset(name: string) {
    const preset = { name, filters, customColumns, visibleColumns };
    setPresets(old => old.filter(p => p.name !== name).concat(preset));
    setSelectedPreset(name);
    setToast(`Saved filter preset: ${name}`);
  }

  function applyPreset(name: string) {
    const preset = presets.find(p => p.name === name);
    if (!preset) return;
    setFilters(preset.filters);
    setCustomColumns(preset.customColumns);
    setVisibleColumns(preset.visibleColumns);
    setSelectedPreset(name);
    setToast(`Applied preset: ${name}`);
  }

  function clearFilters() {
    setFilters({
      search: "",
      statuses: [],
      categories: [],
      organizations: [],
      priorities: [],
      sprints: [],
      assignees: [],
      projects: [],
      releases: [],
      teams: [],
      reporters: [],
      issueTypes: [],
      epics: [],
      labels: [],
      moduleAreas: [],
      dateFrom: "",
      dateTo: "",
      quickFilter: null,
      formulaColumn: "None",
      myItems: false,
      overdueOnly: false,
      blockedOnly: false,
      recentOnly: false,
    });
    setSelectedPreset("Default");
  }

  function exportData(kind: "xlsx" | "csv") {
    const rows = filtered.map(t => Object.fromEntries([
      ...visibleRequiredColumns.map(([key, label]) => [label, String(t[key])]),
      ...visibleCustomColumns.map(c => [c, t.customFields[c] || ""]),
      ...(filters.formulaColumn !== "None" ? [[filters.formulaColumn, computeFormula(t, filters.formulaColumn)]] : []),
    ]));
    const sheet = XLSX.utils.json_to_sheet(rows);
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, "Tasks");
    if (kind === "xlsx") XLSX.writeFile(book, `pulse-${owner.name.toLowerCase().replaceAll(" ", "-")}.xlsx`);
    else XLSX.writeFile(book, `pulse-${owner.name.toLowerCase().replaceAll(" ", "-")}.csv`, { bookType: "csv" });
    setToast(`${filtered.length} rows exported`);
  }

  async function importData(file: File) {
    const data = await file.arrayBuffer();
    const book = XLSX.read(data);
    const rows = XLSX.utils.sheet_to_json<Record<string, string>>(book.Sheets[book.SheetNames[0]], { defval: "" });
    const imported = rows.map((r, i): Task => ({
      id: crypto.randomUUID(),
      ownerId: owner.id,
      date: String(r.Date || new Date().toISOString().slice(0, 10)),
      issueId: String(r["Issue ID"] || `IMP-${i + 1}`),
      description: String(r.Description || "Imported task"),
      category: String(r.Category || "Imported"),
      specStatus: String(r["Spec Status"] || "Draft"),
      responsibility: String(r.Responsibility || owner.name),
      taskStatus: (["Pending", "In Progress", "Completed", "Blocked"].includes(String(r["Task Status"])) ? String(r["Task Status"]) : "Pending") as TaskStatus,
      organization: String(r.Organization || "General"),
      targetDate: String(r["Target Date"] || ""),
      revisedDate: String(r["Revised Date"] || ""),
      actualDate: String(r["Actual Date"] || ""),
      remarks: String(r.Remarks || ""),
      customFields: Object.fromEntries(customColumns.map(c => [c, String(r[c] || "")])),
      comments: [],
      attachments: [],
      activity: [{ id: crypto.randomUUID(), user: currentUser.name, field: "Task", oldValue: "", newValue: "Imported from spreadsheet", createdAt: new Date().toISOString() }],
    }));
    setTasks(old => [...imported, ...old]);
    setToast(`${imported.length} tasks imported successfully`);
  }

  function addCustomColumn(name: string) {
    const trimmed = name.trim();
    if (!trimmed || customColumns.includes(trimmed)) return;
    setCustomColumns(c => [...c, trimmed]);
    setVisibleColumns(c => c.includes(trimmed) ? c : [...c, trimmed]);
    setTasks(old => old.map(t => ({ ...t, customFields: { ...t.customFields, [trimmed]: "" } })));
  }

  return (
    <>
      <div className="page-heading task-heading">
        <div>
          {role === "admin" && <button className="back-crumb" onClick={onBack}><ArrowLeft size={14} /> Team dashboard <ChevronDown size={14} /></button>}
          <h1>{role === "admin" ? `${owner.name}'s tasks` : "My tasks"}</h1>
          <p>{filtered.length} tasks · Updated just now <span className="live-inline"><i /> Live</span></p>
        </div>
        <div className="heading-actions">
          <div className="split-button">
            <button onClick={() => exportData("xlsx")}><ArrowDownToLine size={16} /> Export</button>
            <button onClick={() => exportData("csv")}><ChevronDown size={15} /></button>
          </div>
          <button className="outline-button" onClick={() => importRef.current?.click()}><ArrowUpFromLine size={16} /> Import</button>
          <input ref={importRef} hidden type="file" accept=".xlsx,.xls,.csv" onChange={e => e.target.files?.[0] && importData(e.target.files[0])} />
          <button className="primary-button" onClick={() => setShowNew(true)}><Plus size={17} /> Add task</button>
        </div>
      </div>
      {role === "admin" && <div className="member-switcher"><span>Viewing</span>{team.filter(m => m.role === "user").map(m => <button className={owner.id === m.id ? "active" : ""} key={m.id} onClick={() => onOwnerChange(m.id)}><Avatar member={m} small />{m.name.split(" ")[0]}</button>)}</div>}
      <div className="filter-panel">
        <div className="task-toolbar">
          <div className="period-tabs">{(["Day", "Week", "Month", "Year"] as const).map(p => <button className={period === p ? "active" : ""} key={p} onClick={() => setPeriod(p)}>{p}</button>)}</div>
          <div className="toolbar-filters">
            <label className="inline-search"><Search size={16} /><input value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value }))} placeholder="Search tasks..." /></label>
            <div className="filter-chip-group">
              <button className={`filter-chip ${filters.myItems ? "active" : ""}`} onClick={() => setFilters(f => ({ ...f, myItems: !f.myItems }))}>My items</button>
              <button className={`filter-chip ${filters.overdueOnly ? "active" : ""}`} onClick={() => setFilters(f => ({ ...f, overdueOnly: !f.overdueOnly }))}>Overdue</button>
              <button className={`filter-chip ${filters.blockedOnly ? "active" : ""}`} onClick={() => setFilters(f => ({ ...f, blockedOnly: !f.blockedOnly }))}>Blocked</button>
              <button className={`filter-chip ${filters.recentOnly ? "active" : ""}`} onClick={() => setFilters(f => ({ ...f, recentOnly: !f.recentOnly }))}>Recently updated</button>
            </div>
            <select value={filters.categories[0] || "All categories"} onChange={e => setFilters(f => ({ ...f, categories: e.target.value === "All categories" ? [] : [e.target.value] }))}>
              <option>All categories</option>{[...new Set(scoped.map(t => t.category))].map(x => <option key={x}>{x}</option>)}
            </select>
            <select value={filters.statuses[0] || "All statuses"} onChange={e => setFilters(f => ({ ...f, statuses: e.target.value === "All statuses" ? [] : [e.target.value] }))}>
              <option>All statuses</option>{Object.keys(statusColors).map(x => <option key={x}>{x}</option>)}
            </select>
            <select value={filters.organizations[0] || "All organizations"} onChange={e => setFilters(f => ({ ...f, organizations: e.target.value === "All organizations" ? [] : [e.target.value] }))}>
              <option>All organizations</option>{[...new Set(scoped.map(t => t.organization))].map(x => <option key={x}>{x}</option>)}
            </select>
            <select value={filters.quickFilter || "None"} onChange={e => setFilters(f => ({ ...f, quickFilter: e.target.value === "None" ? null : e.target.value }))}>
              <option value="None">Quick filter</option>
              <option value="High priority">High priority</option>
              <option value="Due soon">Due soon</option>
              <option value="Team blockers">Team blockers</option>
            </select>
            <select value={filters.formulaColumn} onChange={e => setFilters(f => ({ ...f, formulaColumn: e.target.value }))}>
              {formulaOptions.map(option => <option key={option} value={option}>{option}</option>)}
            </select>
            <button className="icon-button" title="Columns" onClick={() => setShowColumns(true)}><Columns3 size={18} /></button>
          </div>
        </div>
        <div className="preset-bar"><div className="preset-list"><span>Saved filters:</span><button className={`preset-pill ${selectedPreset === "Default" ? "active" : ""}`} onClick={() => { clearFilters(); setSelectedPreset("Default"); }}>Default</button>{presets.map(p => <button key={p.name} className={`preset-pill ${selectedPreset === p.name ? "active" : ""}`} onClick={() => applyPreset(p.name)}>{p.name}</button>)}</div><div className="preset-actions"><button className="outline-button" onClick={() => savePreset(prompt("Filter preset name") || `Preset ${presets.length + 1}`)}>Save preset</button><button className="outline-button" onClick={clearFilters}>Clear all</button></div></div>
      </div>
      {selected.length > 0 && <div className="bulk-bar"><span><Check size={15} /> {selected.length} selected</span><span className="bulk-divider" /><span>Set status</span>{(["Pending", "In Progress", "Completed"] as TaskStatus[]).map(s => <button key={s} onClick={() => bulkStatus(s)}>{s}</button>)}<button className="bulk-clear" onClick={() => setSelected([])}><X size={16} /></button></div>}
      <div className="table-card"><div className="table-scroll"><table><thead><tr><th className="select-cell"><input type="checkbox" checked={filtered.length > 0 && selected.length === filtered.length} onChange={e => setSelected(e.target.checked ? filtered.map(t => t.id) : [])} /></th>{visibleRequiredColumns.map(([, label]) => <th key={label}>{label}</th>)}{visibleCustomColumns.map(c => <th key={c}><span className="custom-head">{c}<Sparkles size={12} /></span></th>)}{filters.formulaColumn !== "None" && <th>{filters.formulaColumn}</th>}<th /></tr></thead><tbody>{filtered.map(t => <tr key={t.id} className={selected.includes(t.id) ? "selected-row" : ""} onDoubleClick={() => setActiveTaskId(t.id)}><td className="select-cell"><input type="checkbox" checked={selected.includes(t.id)} onChange={e => setSelected(s => e.target.checked ? [...s, t.id] : s.filter(x => x !== t.id))} /></td>{visibleRequiredColumns.map(([key]) => {
          if (key === "date") return <td key={key} className="date-cell">{new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(`${t.date}T00:00`))}</td>;
          if (key === "issueId") return <td key={key}><button className="issue-link" onClick={() => setActiveTaskId(t.id)}>{t.issueId}</button></td>;
          if (key === "description") return <td key={key} className="description-cell"><button onClick={() => setActiveTaskId(t.id)}>{t.description}</button>{(t.comments.length > 0 || t.attachments.length > 0) && <span className="row-meta">{t.comments.length > 0 && <i><MessageSquare size={12} />{t.comments.length}</i>}{t.attachments.length > 0 && <i><Paperclip size={12} />{t.attachments.length}</i>}</span>}</td>;
          if (key === "category") return <td key={key}><span className="category-pill">{t.category}</span></td>;
          if (key === "taskStatus") return <td key={key}><StatusPill status={t.taskStatus} /></td>;
          if (key === "organization") return <td key={key}>{t.organization}</td>;
          if (key === "targetDate") return <td key={key}>{t.targetDate || "—"}</td>;
          if (key === "revisedDate") return <td key={key}>{t.revisedDate || "—"}</td>;
          if (key === "actualDate") return <td key={key}>{t.actualDate || "—"}</td>;
          if (key === "remarks") return <td key={key} className="remarks-cell">{t.remarks || "—"}</td>;
          return <td key={key}>{String(t[key as keyof Task] ?? "—")}</td>;
        })}{visibleCustomColumns.map(c => <td key={c}>{t.customFields[c] || "—"}</td>)}{filters.formulaColumn !== "None" && <td>{computeFormula(t, filters.formulaColumn)}</td>}<td><button className="mini-more" onClick={() => setActiveTaskId(t.id)}><MoreHorizontal size={17} /></button></td></tr>)}</tbody></table>{filtered.length === 0 && <EmptyState text="No tasks match these filters." />}</div>
        <div className="table-footer">
          <div className="footer-summary">
            <span>Showing {filtered.length} of {scoped.length} tasks</span>
            <div className="footer-status-totals">
              {footerStatusTotals.map(item => (
                <span key={item.taskStatus} className={`status-pill footer-pill ${`status-${item.taskStatus.toLowerCase().replace(/\s/g, "-")}`}`}>
                  {item.taskStatus}: {item.count}
                </span>
              ))}
            </div>
          </div>
          <div className="footer-meta">
            {activeFilterBadges.length > 0 ? (
              <div className="footer-badges">
                {activeFilterBadges.map(tag => <span key={tag} className="filter-badge">{tag}</span>)}
              </div>
            ) : (
              <span className="footer-hint">No filters applied</span>
            )}
            <span><i /> Synced just now</span>
          </div>
        </div>
      </div>
      {activeTask && <TaskDrawer task={activeTask} currentUser={currentUser} role={role} setTasks={setTasks} setNotifications={setNotifications} onClose={() => setActiveTaskId(null)} />}
      {showNew && <NewTaskModal owner={owner} currentUser={currentUser} customColumns={customColumns} onClose={() => setShowNew(false)} onAdd={task => { setTasks(old => [task, ...old]); setShowNew(false); setToast("Task created successfully"); }} />}
      {showColumns && <ColumnsModal columns={customColumns} visibleColumns={visibleColumns} onAdd={addCustomColumn} onRemove={name => { setCustomColumns(c => c.filter(x => x !== name)); setVisibleColumns(c => c.filter(x => x !== name)); setTasks(old => old.map(t => { const customFields = { ...t.customFields }; delete customFields[name]; return { ...t, customFields }; })); }} onToggleVisibility={name => setVisibleColumns(prev => prev.includes(name) ? prev.filter(x => x !== name) : [...prev, name])} onClose={() => setShowColumns(false)} />}
      {toast && <div className="toast"><Check size={17} />{toast}</div>}
    </>
  );
}
