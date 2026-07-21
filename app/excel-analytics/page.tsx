"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Database,
  FileSpreadsheet,
  FileText,
  Filter,
  Layers,
  Merge,
  RefreshCw,
  Sparkles,
  Trash2,
  UploadCloud
} from "lucide-react";
import Shell from "@/components/Shell";
import { usePulse } from "@/components/PulseContext";
import { PageIntro } from "@/components/pulse-ui";
import {
  cleanAndTransformDataset,
  joinDatasetWithTasks,
  ParsedDataset,
  parseFileContent
} from "@/lib/eip/excel-parser";
import ExcelDataGrid from "@/components/eip/ExcelDataGrid";

export default function ExcelAnalyticsPage() {
  const { tasks } = usePulse();
  const [parsedDataset, setParsedDataset] = useState<ParsedDataset | null>(null);
  const [activeRows, setActiveRows] = useState<Record<string, unknown>[]>([]);
  const [cleanOptions, setCleanOptions] = useState({
    removeDuplicates: true,
    trimStrings: true,
    fillMissing: true,
  });
  const [joinColumn, setJoinColumn] = useState<string>("");
  const [isJoined, setIsJoined] = useState(false);

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = evt => {
      const buffer = evt.target?.result as ArrayBuffer;
      const parsed = parseFileContent(buffer, file.name);
      setParsedDataset(parsed);
      setActiveRows(parsed.rows);
      if (parsed.headers.length > 0) {
        setJoinColumn(parsed.headers[0]);
      }
      setIsJoined(false);
    };
    reader.readAsArrayBuffer(file);
  }

  function applyDataCleaning() {
    if (!parsedDataset) return;
    const cleaned = cleanAndTransformDataset(parsedDataset, cleanOptions);
    setActiveRows(cleaned);
    setIsJoined(false);
  }

  function executeDBJoin() {
    if (!parsedDataset || !joinColumn) return;
    const joined = joinDatasetWithTasks(activeRows, tasks, joinColumn);
    setActiveRows(joined);
    setIsJoined(true);
  }

  const activeHeaders = activeRows.length > 0 ? Object.keys(activeRows[0]) : parsedDataset?.headers || [];

  return (
    <Shell>
      <div className="excel-analytics-page">
        <PageIntro
          eyebrow="Data Wrangling & Intelligence"
          title="Excel & Multi-Format Analytics"
          description="Upload external Excel (.xlsx), CSV, JSON, TSV, or XML files. Auto-detect schemas, clean duplicates, transform data types, and join with live database tasks."
        />

        {/* File Upload Zone */}
        {!parsedDataset ? (
          <div className="upload-dropzone">
            <input
              type="file"
              id="file-upload-input"
              accept=".xlsx,.csv,.json,.tsv,.xml"
              onChange={handleFileUpload}
              className="hidden"
            />
            <label htmlFor="file-upload-input" className="upload-label">
              <UploadCloud size={48} className="text-violet-400" />
              <h3>Drop your file here or click to browse</h3>
              <p>Supports .xlsx, .csv, .json, .tsv, and .xml formats</p>
              <span className="upload-badge">Auto-detects Schema & Data Types</span>
            </label>
          </div>
        ) : (
          <div className="analytics-workspace">
            {/* Metadata Summary Banner */}
            <div className="dataset-meta-banner">
              <div className="meta-card">
                <FileSpreadsheet size={20} className="text-violet-400" />
                <div>
                  <strong>{parsedDataset.fileName}</strong>
                  <span>Format: {parsedDataset.fileType}</span>
                </div>
              </div>
              <div className="meta-card">
                <Layers size={20} className="text-emerald-400" />
                <div>
                  <strong>{activeRows.length} Rows</strong>
                  <span>{activeHeaders.length} Columns detected</span>
                </div>
              </div>
              <div className="meta-card">
                <Sparkles size={20} className="text-amber-400" />
                <div>
                  <strong>{parsedDataset.duplicatesCount} Duplicates</strong>
                  <span>{parsedDataset.missingValuesCount} Missing cells</span>
                </div>
              </div>
              <button className="change-file-btn" onClick={() => setParsedDataset(null)}>
                <RefreshCw size={14} /> Upload New File
              </button>
            </div>

            {/* Data Transformation & DB Join Controls */}
            <div className="transformation-controls">
              <div className="control-section">
                <h4>Data Cleaning Rules</h4>
                <div className="checkbox-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={cleanOptions.removeDuplicates}
                      onChange={e => setCleanOptions({ ...cleanOptions, removeDuplicates: e.target.checked })}
                    />
                    <span>Remove Duplicates</span>
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={cleanOptions.trimStrings}
                      onChange={e => setCleanOptions({ ...cleanOptions, trimStrings: e.target.checked })}
                    />
                    <span>Trim Whitespace</span>
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={cleanOptions.fillMissing}
                      onChange={e => setCleanOptions({ ...cleanOptions, fillMissing: e.target.checked })}
                    />
                    <span>Fill Missing Values</span>
                  </label>
                  <button className="transform-action-btn" onClick={applyDataCleaning}>
                    <Sparkles size={14} /> Apply Cleaning
                  </button>
                </div>
              </div>

              <div className="control-section">
                <h4>Database Task Join Engine</h4>
                <div className="join-controls">
                  <span>Join File Column:</span>
                  <select value={joinColumn} onChange={e => setJoinColumn(e.target.value)}>
                    {parsedDataset.headers.map(h => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                  <span>with DB Issue ID / Description</span>
                  <button className="join-action-btn" onClick={executeDBJoin}>
                    <Merge size={14} /> Join Database Tasks
                  </button>
                </div>
                {isJoined && <span className="join-badge"><CheckCircle2 size={12} /> Joined with {tasks.length} DB Tasks</span>}
              </div>
            </div>

            {/* Interactive Data Grid */}
            <div className="grid-section">
              <h3>Interactive Data Grid & Editable Sheet</h3>
              <ExcelDataGrid headers={activeHeaders} initialRows={activeRows} />
            </div>
          </div>
        )}
      </div>
    </Shell>
  );
}
