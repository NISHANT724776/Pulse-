"use client";

import { useState, useTransition } from "react";
import {
  Bookmark,
  Check,
  Clock,
  Copy,
  Database,
  Download,
  FileCode,
  FolderOpen,
  Play,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Table as TableIcon,
  Trash2,
  X
} from "lucide-react";
import Shell from "@/components/Shell";
import { usePulse } from "@/components/PulseContext";
import { PageIntro } from "@/components/pulse-ui";
import { executeSQLQuery, SQLExecutionResult, VIRTUAL_SCHEMAS } from "@/lib/eip/sql-engine";

interface QueryTab {
  id: string;
  title: string;
  query: string;
  result: SQLExecutionResult | null;
}

const DEFAULT_TEMPLATES = [
  { name: "All Tasks Summary", query: "SELECT id, issueId, description, category, taskStatus, responsibility, organization FROM tasks LIMIT 20;" },
  { name: "Task Status Grouping", query: "SELECT taskStatus FROM tasks GROUP BY taskStatus;" },
  { name: "Team Members List", query: "SELECT name, email, role, title FROM members;" },
  { name: "Blocked Tasks Warning", query: "SELECT issueId, responsibility, remarks FROM tasks WHERE taskStatus = 'Blocked';" },
  { name: "Explain Query Plan", query: "EXPLAIN SELECT * FROM tasks WHERE taskStatus = 'Completed';" },
];

export default function SQLStudioPage() {
  const { currentUser, tasks, teamMembers } = usePulse();
  const [tabs, setTabs] = useState<QueryTab[]>([
    {
      id: "tab-1",
      title: "Query 1",
      query: "SELECT issueId, description, category, taskStatus, responsibility, organization FROM tasks WHERE taskStatus = 'In Progress';",
      result: null,
    },
  ]);
  const [activeTabId, setActiveTabId] = useState<string>("tab-1");
  const [history, setHistory] = useState<string[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [activePane, setActivePane] = useState<"results" | "explain">("results");
  const [searchTerm, setSearchTerm] = useState("");
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (!currentUser) return <Shell><div className="page-loading">Loading SQL Analytics Studio...</div></Shell>;

  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];

  function updateActiveQuery(query: string) {
    setTabs(prev =>
      prev.map(t => (t.id === activeTabId ? { ...t, query } : t))
    );
  }

  function addTab() {
    const newId = `tab-${Date.now()}`;
    const newTab: QueryTab = {
      id: newId,
      title: `Query ${tabs.length + 1}`,
      query: "SELECT * FROM tasks LIMIT 10;",
      result: null,
    };
    setTabs(prev => [...prev, newTab]);
    setActiveTabId(newId);
  }

  function closeTab(tabId: string, e: React.MouseEvent) {
    e.stopPropagation();
    if (tabs.length === 1) return;
    const filtered = tabs.filter(t => t.id !== tabId);
    setTabs(filtered);
    if (activeTabId === tabId) {
      setActiveTabId(filtered[0].id);
    }
  }

  function runQuery() {
    startTransition(() => {
      const res = executeSQLQuery(activeTab.query, tasks, teamMembers);
      setTabs(prev =>
        prev.map(t => (t.id === activeTabId ? { ...t, result: res } : t))
      );
      setHistory(prev => Array.from(new Set([activeTab.query, ...prev])).slice(0, 20));
      if (activeTab.query.trim().toUpperCase().startsWith("EXPLAIN")) {
        setActivePane("explain");
      } else {
        setActivePane("results");
      }
    });
  }

  function formatQuery() {
    const formatted = activeTab.query
      .replace(/\s+/g, " ")
      .replace(/\s+(FROM|WHERE|GROUP BY|ORDER BY|LIMIT)\s+/gi, "\n$1 ")
      .trim();
    updateActiveQuery(formatted);
  }

  function copyResults() {
    if (!activeTab.result || activeTab.result.rows.length === 0) return;
    const jsonStr = JSON.stringify(activeTab.result.rows, null, 2);
    navigator.clipboard.writeText(jsonStr);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function downloadCSV() {
    if (!activeTab.result || activeTab.result.rows.length === 0) return;
    const { columns, rows } = activeTab.result;
    const headerRow = columns.join(",");
    const dataRows = rows.map(row =>
      columns.map(col => `"${String(row[col] ?? "").replace(/"/g, '""')}"`).join(",")
    );
    const csvContent = [headerRow, ...dataRows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `sql_query_export_${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function toggleBookmark(q: string) {
    setBookmarks(prev =>
      prev.includes(q) ? prev.filter(b => b !== q) : [...prev, q]
    );
  }

  const filteredRows = (activeTab.result?.rows || []).filter(row =>
    Object.values(row).some(val =>
      String(val).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  return (
    <Shell>
      <div className="sql-studio-page">
        <PageIntro
          eyebrow="Enterprise Analytics Engine"
          title="SQL Analytics Studio"
          description="Execute real-time SQL queries, analyze schema metadata, inspect query execution plans, and export structured engineering insights."
        />

        <div className="studio-layout">
          {/* Sidebar Explorer */}
          <aside className="studio-sidebar">
            <div className="sidebar-section">
              <div className="section-title">
                <Database size={16} /> <span>Database Schemas</span>
              </div>
              <div className="schema-tree">
                {VIRTUAL_SCHEMAS.map(schema => (
                  <details key={schema.name} open className="schema-group">
                    <summary className="schema-table-head">
                      <TableIcon size={14} />
                      <strong>{schema.name}</strong>
                      <span className="col-count">{schema.columns.length} cols</span>
                    </summary>
                    <ul className="column-list">
                      {schema.columns.map(col => (
                        <li
                          key={col.name}
                          onClick={() => updateActiveQuery(`${activeTab.query} ${col.name}`)}
                          title={`${col.description} (${col.type})`}
                        >
                          <span className="col-name">{col.name}</span>
                          <span className={`col-type ${col.type}`}>{col.type}</span>
                        </li>
                      ))}
                    </ul>
                  </details>
                ))}
              </div>
            </div>

            <div className="sidebar-section">
              <div className="section-title">
                <Sparkles size={16} /> <span>Query Templates</span>
              </div>
              <ul className="template-list">
                {DEFAULT_TEMPLATES.map(tpl => (
                  <li key={tpl.name} onClick={() => updateActiveQuery(tpl.query)}>
                    <FileCode size={14} />
                    <span>{tpl.name}</span>
                  </li>
                ))}
              </ul>
            </div>

            {bookmarks.length > 0 && (
              <div className="sidebar-section">
                <div className="section-title">
                  <Bookmark size={16} /> <span>Bookmarked Queries</span>
                </div>
                <ul className="template-list">
                  {bookmarks.map((bm, idx) => (
                    <li key={idx} onClick={() => updateActiveQuery(bm)}>
                      <Bookmark size={13} className="text-amber-400" />
                      <span className="truncate">{bm}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>

          {/* Main Studio Console */}
          <main className="studio-console">
            {/* Query Tabs Header */}
            <div className="studio-tabs-bar">
              <div className="tabs-list">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    className={`studio-tab ${tab.id === activeTabId ? "active" : ""}`}
                    onClick={() => setActiveTabId(tab.id)}
                  >
                    <span>{tab.title}</span>
                    {tabs.length > 1 && (
                      <X size={13} className="tab-close" onClick={e => closeTab(tab.id, e)} />
                    )}
                  </button>
                ))}
                <button className="add-tab-btn" onClick={addTab} title="New Query Tab">
                  <Plus size={15} />
                </button>
              </div>
              <div className="tab-actions">
                <button className="tool-btn" onClick={formatQuery} title="Format SQL">
                  <FileCode size={15} /> <span>Format</span>
                </button>
                <button
                  className={`tool-btn ${bookmarks.includes(activeTab.query) ? "active" : ""}`}
                  onClick={() => toggleBookmark(activeTab.query)}
                  title="Bookmark Query"
                >
                  <Bookmark size={15} />
                </button>
                <button className="run-query-btn" onClick={runQuery} disabled={isPending}>
                  {isPending ? <RefreshCw size={15} className="animate-spin" /> : <Play size={15} />}
                  <span>Run Query</span>
                  <kbd>Ctrl+Enter</kbd>
                </button>
              </div>
            </div>

            {/* Quick SQL Builder Helper Bar */}
            <div className="quick-sql-builder-bar">
              <span className="builder-lbl"><Sparkles size={13} /> Quick SQL Builders:</span>
              <button onClick={() => updateActiveQuery("SELECT id, issueId, description, category, taskStatus, responsibility, organization FROM tasks LIMIT 20;")}>SELECT * Tasks</button>
              <button onClick={() => updateActiveQuery("SELECT issueId, responsibility, remarks FROM tasks WHERE taskStatus = 'Blocked';")}>WHERE Blocked</button>
              <button onClick={() => updateActiveQuery("SELECT taskStatus FROM tasks GROUP BY taskStatus;")}>GROUP BY Status</button>
              <button onClick={() => updateActiveQuery("SELECT name, email, role, title FROM members ORDER BY name ASC;")}>Members Directory</button>
              <button onClick={() => updateActiveQuery("EXPLAIN SELECT * FROM tasks WHERE taskStatus = 'Completed';")}>EXPLAIN Plan</button>
            </div>

            {/* SQL Editor Area */}
            <div className="editor-container">
              <textarea
                className="sql-editor-textarea"
                value={activeTab.query}
                onChange={e => updateActiveQuery(e.target.value)}
                onKeyDown={e => {
                  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                    e.preventDefault();
                    runQuery();
                  }
                }}
                placeholder="Enter SQL query (e.g. SELECT * FROM tasks WHERE taskStatus = 'In Progress';)"
                spellCheck={false}
              />
            </div>

            {/* Execution Status Bar */}
            {activeTab.result && (
              <div className={`status-bar ${activeTab.result.success ? "success" : "error"}`}>
                {activeTab.result.success ? (
                  <>
                    <span className="status-badge success">Success</span>
                    <span>Executed in <strong>{activeTab.result.executionTimeMs} ms</strong></span>
                    <span>Rows returned: <strong>{activeTab.result.rowCount}</strong></span>
                  </>
                ) : (
                  <>
                    <span className="status-badge error">Execution Failed</span>
                    <span>{activeTab.result.error}</span>
                  </>
                )}
              </div>
            )}

            {/* Results Console */}
            <div className="results-console">
              <div className="results-head">
                <div className="pane-switcher">
                  <button
                    className={activePane === "results" ? "active" : ""}
                    onClick={() => setActivePane("results")}
                  >
                    Data Grid ({activeTab.result?.rowCount || 0})
                  </button>
                  <button
                    className={activePane === "explain" ? "active" : ""}
                    onClick={() => setActivePane("explain")}
                  >
                    Query Plan / EXPLAIN
                  </button>
                </div>
                {activeTab.result && activeTab.result.success && (
                  <div className="results-actions">
                    <div className="table-search">
                      <Search size={14} />
                      <input
                        type="text"
                        placeholder="Search results..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                      />
                    </div>
                    <button className="action-pill" onClick={copyResults}>
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                      <span>{copied ? "Copied JSON" : "Copy JSON"}</span>
                    </button>
                    <button className="action-pill primary" onClick={downloadCSV}>
                      <Download size={14} />
                      <span>Export CSV</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Data Grid View */}
              {activePane === "results" && (
                <div className="grid-viewport">
                  {!activeTab.result ? (
                    <div className="empty-studio-state">
                      <Play size={32} />
                      <p>Click <strong>Run Query</strong> or press <kbd>Ctrl+Enter</kbd> to execute your SQL query.</p>
                    </div>
                  ) : !activeTab.result.success ? (
                    <div className="error-studio-state">
                      <p><strong>Query Error:</strong> {activeTab.result.error}</p>
                    </div>
                  ) : filteredRows.length === 0 ? (
                    <div className="empty-studio-state">
                      <p>No rows returned for this query.</p>
                    </div>
                  ) : (
                    <table className="studio-data-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          {activeTab.result.columns.map(col => (
                            <th key={col}>{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {filteredRows.map((row, idx) => (
                          <tr key={idx}>
                            <td className="row-num">{idx + 1}</td>
                            {activeTab.result!.columns.map(col => (
                              <td key={col}>{String(row[col] ?? "")}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {/* Explain View */}
              {activePane === "explain" && (
                <div className="explain-viewport">
                  {activeTab.result?.queryPlan ? (
                    <ol className="query-plan-list">
                      {activeTab.result.queryPlan.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  ) : (
                    <p className="p-4 text-slate-400">Run an EXPLAIN query or click Run Query to inspect execution plan AST.</p>
                  )}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </Shell>
  );
}
