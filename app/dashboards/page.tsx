"use client";

import { useState } from "react";
import {
  Activity,
  ArrowDown,
  ArrowUp,
  BarChart3,
  Check,
  ChevronDown,
  CircleDot,
  Copy,
  Database,
  Download,
  Edit2,
  Filter,
  LayoutDashboard,
  Maximize2,
  MoreVertical,
  Move,
  PanelRight,
  PanelRightClose,
  PieChart,
  Plus,
  RotateCcw,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Table as TableIcon,
  Trash2,
  TrendingUp,
  Workflow,
  X
} from "lucide-react";
import Shell from "@/components/Shell";
import { usePulse } from "@/components/PulseContext";
import { EXECUTIVE_TEMPLATES, DashboardLayout, WidgetConfig } from "@/lib/eip/dashboard-templates";
import WidgetRenderer from "@/components/eip/WidgetRenderer";
import { VIRTUAL_SCHEMAS } from "@/lib/eip/sql-engine";

export default function BIDashboardsPage() {
  const { tasks } = usePulse();
  const [activeView, setActiveView] = useState<"report" | "data" | "model">("report");
  const [activeTemplate, setActiveTemplate] = useState<DashboardLayout>(EXECUTIVE_TEMPLATES[0]);
  const [widgets, setWidgets] = useState<WidgetConfig[]>(EXECUTIVE_TEMPLATES[0].widgets);
  const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>("w1");
  const [crossFilter, setCrossFilter] = useState<{ field: string; val: string } | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [rightPaneOpen, setRightPaneOpen] = useState(false);
  const [openWidgetMenuId, setOpenWidgetMenuId] = useState<string | null>(null);
  const [activeSidebarPanel, setActiveSidebarPanel] = useState<"visuals" | "fields" | "dax">("visuals");

  // DAX Measures State
  const [daxMeasures, setDaxMeasures] = useState<string[]>([
    "Total Tasks = COUNT(tasks[id])",
    "Completion Rate = DIVIDE(COUNTROWS(FILTER(tasks, tasks[taskStatus] = \"Completed\")), COUNTROWS(tasks))",
    "Blocked Tasks = COUNTROWS(FILTER(tasks, tasks[taskStatus] = \"Blocked\"))"
  ]);
  const [newDaxInput, setNewDaxInput] = useState("");
  const [daxModalOpen, setDaxModalOpen] = useState(false);

  const selectedWidget = widgets.find(w => w.id === selectedWidgetId) || widgets[0];

  function loadPreset(tpl: DashboardLayout) {
    setActiveTemplate(tpl);
    setWidgets(tpl.widgets);
    setCrossFilter(null);
  }

  function addVisual(type: WidgetConfig["type"], title?: string) {
    const newW: WidgetConfig = {
      id: `visual-${Date.now()}`,
      type,
      title: title || `New ${type.toUpperCase()} Visual`,
      w: 2,
      h: 2,
      dataKey: "organization"
    };
    setWidgets(prev => [...prev, newW]);
    setSelectedWidgetId(newW.id);
  }

  function handlePaletteClick(type: WidgetConfig["type"]) {
    if (selectedWidgetId) {
      updateWidgetProperty(selectedWidgetId, { type });
    } else {
      addVisual(type);
    }
  }

  function removeVisual(id: string) {
    setWidgets(prev => prev.filter(w => w.id !== id));
    if (selectedWidgetId === id) setSelectedWidgetId(null);
  }

  function cloneVisual(w: WidgetConfig) {
    const cloned: WidgetConfig = {
      ...w,
      id: `visual-${Date.now()}`,
      title: `${w.title} (Copy)`
    };
    setWidgets(prev => [...prev, cloned]);
    setSelectedWidgetId(cloned.id);
  }

  function updateWidgetProperty(id: string, updates: Partial<WidgetConfig>) {
    setWidgets(prev => prev.map(w => (w.id === id ? { ...w, ...updates } : w)));
  }

  function moveWidget(index: number, direction: "up" | "down") {
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= widgets.length) return;
    const items = [...widgets];
    const [moved] = items.splice(index, 1);
    items.splice(newIndex, 0, moved);
    setWidgets(items);
  }

  function addDaxMeasure() {
    if (!newDaxInput.trim()) return;
    setDaxMeasures(prev => [...prev, newDaxInput.trim()]);
    setNewDaxInput("");
    setDaxModalOpen(false);
  }

  const filteredTasks = crossFilter
    ? tasks.filter(t => t.organization === crossFilter.val || t.category === crossFilter.val || t.taskStatus === crossFilter.val)
    : tasks;

  const totalCount = filteredTasks.length;
  const completedCount = filteredTasks.filter(t => t.taskStatus === "Completed").length;
  const inProgressCount = filteredTasks.filter(t => t.taskStatus === "In Progress").length;
  const blockedCount = filteredTasks.filter(t => t.taskStatus === "Blocked").length;
  const completionRate = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <Shell>
      <div className="power-bi-studio-page" onClick={() => setOpenWidgetMenuId(null)}>
        {/* Layer 1: Compact Enterprise Top Header */}
        <div className="pbi-studio-header">
          <div className="header-title-block">
            <h1 className="header-page-title">BI Executive Dashboard</h1>
            <select
              className="header-preset-selector"
              value={activeTemplate.id}
              onChange={e => {
                const tpl = EXECUTIVE_TEMPLATES.find(t => t.id === e.target.value);
                if (tpl) loadPreset(tpl);
              }}
            >
              {EXECUTIVE_TEMPLATES.map(tpl => (
                <option key={tpl.id} value={tpl.id}>{tpl.name}</option>
              ))}
            </select>
          </div>
          <div className="header-meta-group">
            <div className="header-meta-item">
              <span className="meta-dot" style={{ background: isEditMode ? "#7C3AED" : "#22C55E" }}></span>
              <span>{isEditMode ? "Edit Mode Active" : "Live View"}</span>
            </div>
            <div className="header-meta-item">
              <span>Owner: <strong>Pulse Analytics</strong></span>
            </div>
            <div className="header-meta-item">
              <span>Last Saved: <strong>Just Now</strong></span>
            </div>
          </div>
        </div>

        {/* Layer 2: Single Dominant Command Bar */}
        <div className="pbi-command-bar">
          <div className="command-group-left">
            {!isEditMode ? (
              <button
                className="command-btn primary"
                onClick={() => {
                  setIsEditMode(true);
                  setRightPaneOpen(true);
                }}
              >
                <Edit2 size={15} /> <span>Edit Dashboard</span>
              </button>
            ) : (
              <>
                <button
                  className="command-btn"
                  style={{ background: "#22C55E", borderColor: "#22C55E", color: "white" }}
                  onClick={() => {
                    setIsEditMode(false);
                    setRightPaneOpen(false);
                  }}
                >
                  <Check size={15} /> <span>Done Editing</span>
                </button>
                <button className="command-btn primary" onClick={() => addVisual("bar", "Custom Chart Visual")}>
                  <Plus size={15} /> <span>New Visual</span>
                </button>
                <button className="command-btn" onClick={() => setDaxModalOpen(true)}>
                  <Sparkles size={15} /> <span>New DAX Measure</span>
                </button>
              </>
            )}

            {crossFilter && (
              <button className="slicer-pill" onClick={() => setCrossFilter(null)}>
                <Filter size={11} /> Sliced by: <strong>{crossFilter.val}</strong> (Clear)
              </button>
            )}
          </div>

          <div className="command-group-left">
            <button className="command-btn" onClick={() => setCrossFilter(null)} title="Reset Filters">
              <RotateCcw size={14} /> <span>Reset Filter</span>
            </button>
            <button className="command-btn" onClick={() => alert("Dashboard shared successfully")} title="Share Dashboard">
              <Share2 size={14} /> <span>Share</span>
            </button>
            <button className="command-btn" onClick={() => alert("Report exported to PDF/PBIX")} title="Export Report">
              <Download size={14} /> <span>Export</span>
            </button>
            {isEditMode && (
              <button
                className={`command-btn ${rightPaneOpen ? "active" : ""}`}
                onClick={() => setRightPaneOpen(!rightPaneOpen)}
                title="Toggle Properties Sidebar"
              >
                {rightPaneOpen ? <PanelRightClose size={15} /> : <PanelRight size={15} />}
                <span>{rightPaneOpen ? "Hide Sidebar" : "Show Sidebar"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Layer 3: Studio Workspace Shell */}
        <div className={`pbi-studio-workspace ${!isEditMode || !rightPaneOpen ? "right-pane-hidden" : ""}`}>
          {/* Left Icon Navigation Bar (48x48 rounded buttons) */}
          <aside className="pbi-left-icon-bar">
            <button
              className={`nav-icon-btn ${activeView === "report" ? "active" : ""}`}
              onClick={() => setActiveView("report")}
            >
              <LayoutDashboard size={22} />
              <span className="nav-tooltip">Report Canvas</span>
            </button>
            <button
              className={`nav-icon-btn ${activeView === "data" ? "active" : ""}`}
              onClick={() => setActiveView("data")}
            >
              <TableIcon size={22} />
              <span className="nav-tooltip">Data View</span>
            </button>
            <button
              className={`nav-icon-btn ${activeView === "model" ? "active" : ""}`}
              onClick={() => setActiveView("model")}
            >
              <Workflow size={22} />
              <span className="nav-tooltip">Model View</span>
            </button>
          </aside>

          {/* VIEW 1: REPORT CANVAS VIEW */}
          {activeView === "report" && (
            <main className="pbi-canvas-viewport">
              {/* Microsoft Fabric Style Summary KPI Cards */}
              <div className="pbi-fabric-summary">
                <div className="fabric-kpi-card">
                  <span className="kpi-card-label">Total Workload</span>
                  <strong className="kpi-card-metric">{totalCount}</strong>
                  <span className="kpi-card-trend">Tasks in active scope</span>
                </div>
                <div className="fabric-kpi-card">
                  <span className="kpi-card-label">Completion Rate</span>
                  <strong className="kpi-card-metric" style={{ color: "#22C55E" }}>{completionRate}%</strong>
                  <span className="kpi-card-trend">{completedCount} tasks delivered</span>
                </div>
                <div className="fabric-kpi-card">
                  <span className="kpi-card-label">In Progress</span>
                  <strong className="kpi-card-metric" style={{ color: "#7C3AED" }}>{inProgressCount}</strong>
                  <span className="kpi-card-trend">Active sprint workload</span>
                </div>
                <div className="fabric-kpi-card">
                  <span className="kpi-card-label">Delivery Risk</span>
                  <strong className="kpi-card-metric" style={{ color: blockedCount ? "#EF4444" : "#22C55E" }}>{blockedCount}</strong>
                  <span className="kpi-card-trend">{blockedCount > 0 ? "Requires team resolution" : "No delivery risks"}</span>
                </div>
              </div>

              {/* 4-Column Grid Canvas */}
              <div className="pbi-grid-canvas">
                {widgets.map((w, index) => (
                  <div
                    key={w.id}
                    className={`pbi-visual-card col-span-${w.w} ${selectedWidgetId === w.id ? "selected" : ""}`}
                    onClick={() => setSelectedWidgetId(w.id)}
                  >
                    <div className="widget-card-header">
                      <span className="widget-card-title">{w.title}</span>
                      {isEditMode && (
                        <button
                          className="widget-options-trigger"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenWidgetMenuId(openWidgetMenuId === w.id ? null : w.id);
                          }}
                          title="Visual Options"
                        >
                          <MoreVertical size={16} />
                        </button>
                      )}

                      {/* Contextual Dropdown Menu (⋮) */}
                      {isEditMode && openWidgetMenuId === w.id && (
                        <div className="widget-context-menu" onClick={e => e.stopPropagation()}>
                          <button
                            className="menu-item"
                            onClick={() => {
                              const newTitle = prompt("Enter new title:", w.title);
                              if (newTitle) updateWidgetProperty(w.id, { title: newTitle });
                              setOpenWidgetMenuId(null);
                            }}
                          >
                            <Edit2 size={14} /> <span>Rename Visual</span>
                          </button>
                          <div className="menu-divider" />
                          <button
                            className="menu-item"
                            onClick={() => {
                              updateWidgetProperty(w.id, { w: 1 });
                              setOpenWidgetMenuId(null);
                            }}
                          >
                            <Maximize2 size={14} /> <span>1 Column (1x)</span>
                          </button>
                          <button
                            className="menu-item"
                            onClick={() => {
                              updateWidgetProperty(w.id, { w: 2 });
                              setOpenWidgetMenuId(null);
                            }}
                          >
                            <Maximize2 size={14} /> <span>2 Columns (2x)</span>
                          </button>
                          <button
                            className="menu-item"
                            onClick={() => {
                              updateWidgetProperty(w.id, { w: 4 });
                              setOpenWidgetMenuId(null);
                            }}
                          >
                            <Maximize2 size={14} /> <span>Full Width (4x)</span>
                          </button>
                          <div className="menu-divider" />
                          <button
                            className="menu-item"
                            onClick={() => {
                              moveWidget(index, "up");
                              setOpenWidgetMenuId(null);
                            }}
                          >
                            <ArrowUp size={14} /> <span>Move Up</span>
                          </button>
                          <button
                            className="menu-item"
                            onClick={() => {
                              moveWidget(index, "down");
                              setOpenWidgetMenuId(null);
                            }}
                          >
                            <ArrowDown size={14} /> <span>Move Down</span>
                          </button>
                          <button
                            className="menu-item"
                            onClick={() => {
                              cloneVisual(w);
                              setOpenWidgetMenuId(null);
                            }}
                          >
                            <Copy size={14} /> <span>Duplicate</span>
                          </button>
                          <div className="menu-divider" />
                          <button
                            className="menu-item danger"
                            onClick={() => {
                              removeVisual(w.id);
                              setOpenWidgetMenuId(null);
                            }}
                          >
                            <Trash2 size={14} /> <span>Delete Visual</span>
                          </button>
                        </div>
                      )}
                    </div>

                    <WidgetRenderer
                      widget={w}
                      tasks={filteredTasks}
                      onFilterChange={(key, val) => setCrossFilter({ field: key, val })}
                    />
                  </div>
                ))}
              </div>
            </main>
          )}

          {/* VIEW 2: DATA TABLE VIEW */}
          {activeView === "data" && (
            <main className="pbi-data-viewport">
              <div className="data-table-card">
                <div className="table-meta-bar">
                  <span>Table: <strong>tasks</strong> ({tasks.length} Total Records)</span>
                </div>
                <div className="table-scroll-container">
                  <table className="pbi-data-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>issueId</th>
                        <th>description</th>
                        <th>category</th>
                        <th>taskStatus</th>
                        <th>responsibility</th>
                        <th>organization</th>
                        <th>targetDate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tasks.map((task, idx) => (
                        <tr key={task.id}>
                          <td>{idx + 1}</td>
                          <td><strong>{task.issueId}</strong></td>
                          <td>{task.description}</td>
                          <td>{task.category}</td>
                          <td><span className={`status-pill ${task.taskStatus.toLowerCase().replace(" ", "-")}`}>{task.taskStatus}</span></td>
                          <td>{task.responsibility}</td>
                          <td>{task.organization}</td>
                          <td>{task.targetDate}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </main>
          )}

          {/* VIEW 3: MODEL / ERD RELATIONSHIP VIEW */}
          {activeView === "model" && (
            <main className="pbi-model-viewport">
              <div className="erd-canvas">
                <div className="erd-table-card">
                  <div className="erd-table-head"><Database size={15} /> <strong>tasks</strong> (Fact Table)</div>
                  <ul>
                    <li>🔑 id (PK)</li>
                    <li>issueId</li>
                    <li>description</li>
                    <li>category</li>
                    <li>taskStatus</li>
                    <li>ownerId (FK)</li>
                    <li>organization</li>
                  </ul>
                </div>

                <div className="erd-connector-line">
                  <span>1 to N Relationship</span>
                </div>

                <div className="erd-table-card">
                  <div className="erd-table-head"><Database size={15} /> <strong>members</strong> (Dimension)</div>
                  <ul>
                    <li>🔑 id (PK)</li>
                    <li>name</li>
                    <li>username</li>
                    <li>email</li>
                    <li>role</li>
                    <li>title</li>
                  </ul>
                </div>
              </div>
            </main>
          )}

          {/* Right Collapsible Sidebar (280px) */}
          {rightPaneOpen && (
            <aside className="pbi-right-sidebar">
              {/* Section 1: Visualizations & Formatting */}
              <div className="sidebar-section">
                <div
                  className="sidebar-section-header cursor-pointer"
                  onClick={() => setActiveSidebarPanel(activeSidebarPanel === "visuals" ? "fields" : "visuals")}
                >
                  <span>Visualizations & Formatting</span>
                  <ChevronDown size={14} style={{ transform: activeSidebarPanel === "visuals" ? "rotate(180deg)" : "none", transition: "transform 0.15s" }} />
                </div>

                {activeSidebarPanel === "visuals" && (
                  <>
                    <div className="visuals-icon-grid">
                      <button className={`visual-icon-btn ${selectedWidget?.type === "bar" ? "active" : ""}`} onClick={() => handlePaletteClick("bar")} title="Bar Chart"><BarChart3 size={16} /></button>
                      <button className={`visual-icon-btn ${selectedWidget?.type === "line" ? "active" : ""}`} onClick={() => handlePaletteClick("line")} title="Line Chart"><TrendingUp size={16} /></button>
                      <button className={`visual-icon-btn ${selectedWidget?.type === "area" ? "active" : ""}`} onClick={() => handlePaletteClick("area")} title="Area Chart"><Activity size={16} /></button>
                      <button className={`visual-icon-btn ${selectedWidget?.type === "pie" ? "active" : ""}`} onClick={() => handlePaletteClick("pie")} title="Pie Chart"><PieChart size={16} /></button>
                      <button className={`visual-icon-btn ${selectedWidget?.type === "donut" ? "active" : ""}`} onClick={() => handlePaletteClick("donut")} title="Donut Chart"><PieChart size={16} style={{ transform: "rotate(45deg)" }} /></button>
                      <button className={`visual-icon-btn ${selectedWidget?.type === "card" ? "active" : ""}`} onClick={() => handlePaletteClick("card")} title="Metric Card"><LayoutDashboard size={16} /></button>
                      <button className={`visual-icon-btn ${selectedWidget?.type === "kpi" ? "active" : ""}`} onClick={() => handlePaletteClick("kpi")} title="KPI Indicator"><SlidersHorizontal size={16} /></button>
                      <button className={`visual-icon-btn ${selectedWidget?.type === "matrix" ? "active" : ""}`} onClick={() => handlePaletteClick("matrix")} title="Matrix Table"><TableIcon size={16} /></button>
                      <button className={`visual-icon-btn ${selectedWidget?.type === "radar" ? "active" : ""}`} onClick={() => handlePaletteClick("radar")} title="Radar Chart"><Sparkles size={16} /></button>
                      <button className={`visual-icon-btn ${selectedWidget?.type === "gauge" ? "active" : ""}`} onClick={() => handlePaletteClick("gauge")} title="Gauge Chart"><CircleDot size={16} /></button>
                      <button className={`visual-icon-btn ${selectedWidget?.type === "scatter" ? "active" : ""}`} onClick={() => handlePaletteClick("scatter")} title="Scatter Plot"><Share2 size={16} /></button>
                    </div>

                    {selectedWidget && (
                      <div className="field-bins-container">
                        <div className="bin-group">
                          <label>Data Key / Grouping Field:</label>
                          <select
                            value={selectedWidget.dataKey || "organization"}
                            onChange={e => updateWidgetProperty(selectedWidget.id, { dataKey: e.target.value })}
                          >
                            <option value="organization">organization</option>
                            <option value="category">category</option>
                            <option value="taskStatus">taskStatus</option>
                            <option value="responsibility">responsibility</option>
                            <option value="specStatus">specStatus</option>
                            <option value="issueId">issueId</option>
                          </select>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Section 2: Fields & Data Models */}
              <div className="sidebar-section">
                <div
                  className="sidebar-section-header cursor-pointer"
                  onClick={() => setActiveSidebarPanel(activeSidebarPanel === "fields" ? "dax" : "fields")}
                >
                  <span>Fields & Data Models</span>
                  <ChevronDown size={14} style={{ transform: activeSidebarPanel === "fields" ? "rotate(180deg)" : "none", transition: "transform 0.15s" }} />
                </div>

                {activeSidebarPanel === "fields" && (
                  <div className="fields-tree">
                    {VIRTUAL_SCHEMAS.map(s => (
                      <details key={s.name} open className="tree-table">
                        <summary className="tree-head">
                          <TableIcon size={13} />
                          <strong>{s.name}</strong>
                        </summary>
                        <ul className="tree-fields">
                          {s.columns.map(col => (
                            <li
                              key={col.name}
                              onClick={() => {
                                if (selectedWidgetId) {
                                  updateWidgetProperty(selectedWidgetId, { dataKey: col.name });
                                } else {
                                  addVisual("bar", `${col.name} Distribution`);
                                }
                              }}
                              className="cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={selectedWidget?.dataKey === col.name}
                                readOnly
                              />
                              <span>{col.name}</span>
                              <small>{col.type}</small>
                            </li>
                          ))}
                        </ul>
                      </details>
                    ))}
                  </div>
                )}
              </div>

              {/* Section 3: DAX Calculations */}
              <div className="sidebar-section">
                <div
                  className="sidebar-section-header cursor-pointer"
                  onClick={() => setActiveSidebarPanel(activeSidebarPanel === "dax" ? "visuals" : "dax")}
                >
                  <span>DAX Measures</span>
                  <ChevronDown size={14} style={{ transform: activeSidebarPanel === "dax" ? "rotate(180deg)" : "none", transition: "transform 0.15s" }} />
                </div>

                {activeSidebarPanel === "dax" && (
                  <div className="flex flex-col gap-2">
                    {daxMeasures.map((m, idx) => (
                      <div key={idx} className="dax-chip" style={{ wordBreak: "break-all" }}>
                        fx {m}
                      </div>
                    ))}
                    <button
                      className="command-btn"
                      style={{ marginTop: "8px", fontSize: "12px", width: "100%", justifyContent: "center" }}
                      onClick={() => setDaxModalOpen(true)}
                    >
                      <Plus size={13} /> Add DAX Expression
                    </button>
                  </div>
                )}
              </div>
            </aside>
          )}
        </div>

        {/* DAX Measure Modal */}
        {daxModalOpen && (
          <div className="modal-backdrop" onClick={() => setDaxModalOpen(false)}>
            <div className="wizard-modal-box" onClick={e => e.stopPropagation()}>
              <h3>New DAX Formula Measure</h3>
              <p>Write custom DAX calculations e.g. <code>Completion Rate = DIVIDE(COUNTROWS(...), COUNTROWS(...))</code></p>
              <div className="form-group">
                <label>DAX Formula Expression</label>
                <textarea
                  className="dax-textarea"
                  value={newDaxInput}
                  onChange={e => setNewDaxInput(e.target.value)}
                  placeholder="e.g. Total Velocity = SUM(tasks[story_points])"
                  rows={4}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setDaxModalOpen(false)}>Cancel</button>
                <button type="button" className="btn-save" onClick={addDaxMeasure}><Sparkles size={14} /> Add DAX Measure</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Shell>
  );
}
