"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Copy, Download, Filter, RotateCcw, RotateCw, Save, Search, Sparkles } from "lucide-react";
import * as XLSX from "xlsx";

interface ExcelDataGridProps {
  headers: string[];
  initialRows: Record<string, unknown>[];
  onSave?: (updatedRows: Record<string, unknown>[]) => void;
}

export default function ExcelDataGrid({ headers, initialRows, onSave }: ExcelDataGridProps) {
  const [rows, setRows] = useState<Record<string, unknown>[]>(initialRows);
  const [history, setHistory] = useState<Record<string, unknown>[][]>([initialRows]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [filterQuery, setFilterQuery] = useState("");
  const [freezeHeader, setFreezeHeader] = useState(true);
  const [conditionalFormatting, setConditionalFormatting] = useState(true);

  useEffect(() => {
    setRows(initialRows);
    setHistory([initialRows]);
    setHistoryIndex(0);
  }, [initialRows]);

  function updateCell(rowIndex: number, colName: string, value: string) {
    let finalVal: unknown = value;

    // Handle Formula support e.g. =SUM(5, 10)
    if (value.startsWith("=")) {
      try {
        const expr = value.substring(1).trim().toUpperCase();
        if (expr.startsWith("SUM(")) {
          const nums = expr.match(/\d+/g)?.map(Number) || [];
          finalVal = nums.reduce((a, b) => a + b, 0);
        } else if (expr.startsWith("AVG(")) {
          const nums = expr.match(/\d+/g)?.map(Number) || [];
          finalVal = nums.length > 0 ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
        } else {
          finalVal = value;
        }
      } catch {
        finalVal = value;
      }
    } else if (!isNaN(Number(value)) && value.trim() !== "") {
      finalVal = Number(value);
    }

    const nextRows = rows.map((r, idx) => (idx === rowIndex ? { ...r, [colName]: finalVal } : r));
    setRows(nextRows);

    // Record undo history
    const nextHistory = history.slice(0, historyIndex + 1);
    nextHistory.push(nextRows);
    setHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
  }

  function undo() {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setRows(history[historyIndex - 1]);
    }
  }

  function redo() {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setRows(history[historyIndex + 1]);
    }
  }

  function handleSort(col: string) {
    let dir: "asc" | "desc" = "asc";
    if (sortCol === col && sortDir === "asc") dir = "desc";
    setSortCol(col);
    setSortDir(dir);

    const sorted = [...rows].sort((a, b) => {
      const valA = a[col] ?? "";
      const valB = b[col] ?? "";
      if (valA < valB) return dir === "asc" ? -1 : 1;
      if (valA > valB) return dir === "asc" ? 1 : -1;
      return 0;
    });
    setRows(sorted);
  }

  function exportXLSX() {
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "CleanedData");
    XLSX.writeFile(wb, `excel_analytics_export_${Date.now()}.xlsx`);
  }

  const filteredRows = rows.filter(row =>
    Object.values(row).some(val =>
      String(val).toLowerCase().includes(filterQuery.toLowerCase())
    )
  );

  return (
    <div className="excel-grid-container">
      {/* Grid Toolbar */}
      <div className="grid-toolbar">
        <div className="toolbar-group">
          <button className="grid-btn" onClick={undo} disabled={historyIndex === 0} title="Undo (Ctrl+Z)">
            <RotateCcw size={14} /> <span>Undo</span>
          </button>
          <button className="grid-btn" onClick={redo} disabled={historyIndex === history.length - 1} title="Redo (Ctrl+Y)">
            <RotateCw size={14} /> <span>Redo</span>
          </button>
          <button
            className={`grid-btn ${freezeHeader ? "active" : ""}`}
            onClick={() => setFreezeHeader(!freezeHeader)}
          >
            Freeze Header
          </button>
          <button
            className={`grid-btn ${conditionalFormatting ? "active" : ""}`}
            onClick={() => setConditionalFormatting(!conditionalFormatting)}
          >
            <Sparkles size={14} /> <span>Conditional Color</span>
          </button>
        </div>

        <div className="toolbar-group">
          <div className="grid-search-box">
            <Search size={14} />
            <input
              type="text"
              placeholder="Search or filter rows..."
              value={filterQuery}
              onChange={e => setFilterQuery(e.target.value)}
            />
          </div>
          {onSave && (
            <button className="grid-btn primary" onClick={() => onSave(rows)}>
              <Save size={14} /> <span>Save Changes</span>
            </button>
          )}
          <button className="grid-btn success" onClick={exportXLSX}>
            <Download size={14} /> <span>Export Excel</span>
          </button>
        </div>
      </div>

      {/* Editable Grid Viewport */}
      <div className={`grid-table-wrapper ${freezeHeader ? "sticky-head" : ""}`}>
        <table className="excel-table">
          <thead>
            <tr>
              <th className="cell-num-col">#</th>
              {headers.map(header => (
                <th key={header} onClick={() => handleSort(header)} className="sortable-th">
                  <div className="th-content">
                    <span>{header}</span>
                    {sortCol === header && (
                      sortDir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredRows.map((row, rIdx) => (
              <tr key={rIdx}>
                <td className="cell-num">{rIdx + 1}</td>
                {headers.map(h => {
                  const val = row[h];
                  const strVal = String(val ?? "");
                  let formatClass = "";

                  if (conditionalFormatting) {
                    if (strVal.toLowerCase() === "completed" || strVal.toLowerCase() === "approved") formatClass = "bg-emerald-500/10 text-emerald-400";
                    else if (strVal.toLowerCase() === "blocked" || strVal.toLowerCase() === "high") formatClass = "bg-rose-500/10 text-rose-400";
                    else if (strVal.toLowerCase() === "in progress" || strVal.toLowerCase() === "in review") formatClass = "bg-amber-500/10 text-amber-400";
                  }

                  return (
                    <td key={h} className={`grid-td ${formatClass}`}>
                      <input
                        type="text"
                        className="cell-input"
                        value={strVal}
                        onChange={e => updateCell(rIdx, h, e.target.value)}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
          {/* Summary Footer */}
          <tfoot>
            <tr>
              <td className="cell-num">Total</td>
              {headers.map(h => {
                const nums = filteredRows
                  .map(r => r[h])
                  .filter(val => val !== "" && val !== null && val !== undefined && typeof val !== "boolean")
                  .map(val => Number(val))
                  .filter(n => !isNaN(n));
                const sum = nums.reduce((a, b) => a + b, 0);
                return (
                  <td key={h} className="footer-summary-td">
                    {nums.length > 0 ? `Sum: ${sum.toLocaleString()}` : `Count: ${filteredRows.length}`}
                  </td>
                );
              })}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
