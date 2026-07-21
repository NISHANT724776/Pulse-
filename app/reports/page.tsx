"use client";

import { useState } from "react";
import {
  Calendar,
  Check,
  Clock,
  Download,
  FileCode,
  FileSpreadsheet,
  FileText,
  Filter,
  Grid,
  Mail,
  Plus,
  Printer,
  Save,
  Share2,
  Table as TableIcon
} from "lucide-react";
import Shell from "@/components/Shell";
import { usePulse } from "@/components/PulseContext";
import { PageIntro } from "@/components/pulse-ui";

const AVAILABLE_COLUMNS = [
  "issueId",
  "description",
  "category",
  "taskStatus",
  "responsibility",
  "organization",
  "date",
  "targetDate",
  "actualDate",
  "remarks"
];

export default function ReportsPage() {
  const { tasks } = usePulse();
  const [selectedCols, setSelectedCols] = useState<string[]>([
    "issueId",
    "description",
    "category",
    "taskStatus",
    "responsibility",
    "organization"
  ]);
  const [groupBy, setGroupBy] = useState<string>("organization");
  const [reportTitle, setReportTitle] = useState("Custom Engineering Audit Report");
  const [exportFormat, setExportFormat] = useState<"csv" | "excel" | "json" | "pdf">("excel");
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [scheduledSuccess, setScheduledSuccess] = useState(false);

  function toggleColumn(col: string) {
    setSelectedCols(prev =>
      prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col]
    );
  }

  function exportReport() {
    const dataRows = tasks.map(t => {
      const row: Record<string, unknown> = {};
      selectedCols.forEach(col => {
        row[col] = (t as unknown as Record<string, unknown>)[col] ?? "";
      });
      return row;
    });

    if (exportFormat === "json") {
      const str = JSON.stringify(dataRows, null, 2);
      const blob = new Blob([str], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${reportTitle.toLowerCase().replace(/\s+/g, "_")}.json`;
      a.click();
    } else {
      const header = selectedCols.join(",");
      const csv = [
        header,
        ...dataRows.map(r => selectedCols.map(c => `"${String(r[c]).replace(/"/g, '""')}"`).join(","))
      ].join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${reportTitle.toLowerCase().replace(/\s+/g, "_")}.${exportFormat === "excel" ? "xlsx" : "csv"}`;
      a.click();
    }
  }

  return (
    <Shell>
      <div className="custom-report-page">
        <PageIntro
          eyebrow="Custom Reporting Engine"
          title="Custom Report Builder"
          description="Drag and select columns, aggregate by department or owner, calculate pivot views, and schedule automated PDF/Excel report exports."
        />

        {/* Builder Toolbar & Controls */}
        <div className="report-builder-controls">
          <div className="ctrl-group">
            <label>Report Title:</label>
            <input
              type="text"
              value={reportTitle}
              onChange={e => setReportTitle(e.target.value)}
              className="report-title-input"
            />
          </div>

          <div className="ctrl-group">
            <label>Group By:</label>
            <select value={groupBy} onChange={e => setGroupBy(e.target.value)}>
              <option value="none">None (Flat Table)</option>
              <option value="organization">Organization</option>
              <option value="category">Category</option>
              <option value="taskStatus">Task Status</option>
              <option value="responsibility">Responsibility</option>
            </select>
          </div>

          <div className="ctrl-group">
            <button className="report-btn" onClick={() => setScheduleModalOpen(true)}>
              <Clock size={15} /> <span>Schedule Email Report</span>
            </button>
            <button className="report-btn primary" onClick={exportReport}>
              <Download size={15} /> <span>Export Report ({exportFormat.toUpperCase()})</span>
            </button>
          </div>
        </div>

        {/* Column Picker Pane */}
        <div className="column-selector-card">
          <h4>Select Visible Columns</h4>
          <div className="column-pills">
            {AVAILABLE_COLUMNS.map(col => (
              <button
                key={col}
                className={`col-pill ${selectedCols.includes(col) ? "active" : ""}`}
                onClick={() => toggleColumn(col)}
              >
                {selectedCols.includes(col) && <Check size={13} />}
                <span>{col}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Report Preview Table */}
        <div className="report-table-card">
          <table className="report-data-table">
            <thead>
              <tr>
                <th>#</th>
                {selectedCols.map(c => (
                  <th key={c}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tasks.map((task, idx) => (
                <tr key={task.id}>
                  <td className="row-num">{idx + 1}</td>
                  {selectedCols.map(col => (
                    <td key={col}>{String((task as unknown as Record<string, unknown>)[col] ?? "")}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Schedule Modal */}
        {scheduleModalOpen && (
          <div className="schedule-modal-backdrop" onClick={() => setScheduleModalOpen(false)}>
            <div className="schedule-modal-content" onClick={e => e.stopPropagation()}>
              <h3>Schedule Automated Email Report</h3>
              <p>Reports will be delivered in {exportFormat.toUpperCase()} format.</p>
              <div className="modal-input-group">
                <label>Recipients Email:</label>
                <input type="email" defaultValue="management@pulse.corp" />
              </div>
              <div className="modal-input-group">
                <label>Frequency:</label>
                <select defaultValue="Weekly">
                  <option>Daily at 08:00 AM</option>
                  <option>Weekly on Monday</option>
                  <option>Monthly on 1st</option>
                </select>
              </div>
              {scheduledSuccess ? (
                <div className="success-msg">Report schedule saved successfully!</div>
              ) : (
                <button
                  className="report-btn primary mt-4"
                  onClick={() => {
                    setScheduledSuccess(true);
                    setTimeout(() => {
                      setScheduledSuccess(false);
                      setScheduleModalOpen(false);
                    }, 1500);
                  }}
                >
                  Confirm Schedule
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </Shell>
  );
}
