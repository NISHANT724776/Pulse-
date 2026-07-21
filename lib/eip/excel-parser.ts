import * as XLSX from "xlsx";
import type { Task } from "@/lib/types";

export interface ParsedDataset {
  fileName: string;
  fileType: string;
  headers: string[];
  dataTypes: Record<string, "string" | "number" | "boolean" | "date">;
  rows: Record<string, unknown>[];
  duplicatesCount: number;
  missingValuesCount: number;
}

export function parseFileContent(
  buffer: ArrayBuffer,
  fileName: string
): ParsedDataset {
  const extension = fileName.split(".").pop()?.toLowerCase() || "";
  let rows: Record<string, unknown>[] = [];

  if (extension === "json") {
    const text = new TextDecoder().decode(buffer);
    const parsed = JSON.parse(text);
    rows = Array.isArray(parsed) ? parsed : [parsed];
  } else {
    const workbook = XLSX.read(buffer, { type: "array" });
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    rows = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
  }

  if (rows.length === 0) {
    return {
      fileName,
      fileType: extension.toUpperCase(),
      headers: [],
      dataTypes: {},
      rows: [],
      duplicatesCount: 0,
      missingValuesCount: 0
    };
  }

  const headers = Object.keys(rows[0]);
  const dataTypes: Record<string, "string" | "number" | "boolean" | "date"> = {};
  let missingValuesCount = 0;

  headers.forEach(h => {
    const firstNonNull = rows.find(r => r[h] !== "" && r[h] !== null && r[h] !== undefined);
    if (!firstNonNull) {
      dataTypes[h] = "string";
    } else {
      const val = firstNonNull[h];
      if (typeof val === "number") dataTypes[h] = "number";
      else if (typeof val === "boolean") dataTypes[h] = "boolean";
      else if (!isNaN(Date.parse(String(val))) && String(val).length > 6 && /^\d{4}-\d{2}-\d{2}/.test(String(val))) dataTypes[h] = "date";
      else dataTypes[h] = "string";
    }
  });

  // Calculate missing & duplicate rows
  const seenStr = new Set<string>();
  let duplicatesCount = 0;

  rows.forEach(r => {
    const rowStr = JSON.stringify(r);
    if (seenStr.has(rowStr)) duplicatesCount++;
    else seenStr.add(rowStr);

    headers.forEach(h => {
      if (r[h] === "" || r[h] === null || r[h] === undefined) {
        missingValuesCount++;
      }
    });
  });

  return {
    fileName,
    fileType: extension.toUpperCase(),
    headers,
    dataTypes,
    rows,
    duplicatesCount,
    missingValuesCount
  };
}

export function cleanAndTransformDataset(
  dataset: ParsedDataset,
  options: { removeDuplicates: boolean; trimStrings: boolean; fillMissing: boolean }
): Record<string, unknown>[] {
  let cleaned = [...dataset.rows];

  if (options.removeDuplicates) {
    const seen = new Set<string>();
    cleaned = cleaned.filter(r => {
      const str = JSON.stringify(r);
      if (seen.has(str)) return false;
      seen.add(str);
      return true;
    });
  }

  cleaned = cleaned.map(r => {
    const newRow: Record<string, unknown> = {};
    dataset.headers.forEach(h => {
      let val = r[h];
      if (options.trimStrings && typeof val === "string") {
        val = val.trim();
      }
      if (options.fillMissing && (val === "" || val === null || val === undefined)) {
        val = dataset.dataTypes[h] === "number" ? 0 : "N/A";
      }
      newRow[h] = val;
    });
    return newRow;
  });

  return cleaned;
}

export function joinDatasetWithTasks(
  datasetRows: Record<string, unknown>[],
  tasks: Task[],
  joinColumn: string
): Record<string, unknown>[] {
  return datasetRows.map(row => {
    const keyVal = String(row[joinColumn] || "").toLowerCase();
    const matchedTask = tasks.find(
      t => t.issueId.toLowerCase() === keyVal || t.description.toLowerCase().includes(keyVal)
    );

    return {
      ...row,
      matched_db_issueId: matchedTask ? matchedTask.issueId : "No Match",
      matched_db_status: matchedTask ? matchedTask.taskStatus : "N/A",
      matched_db_owner: matchedTask ? matchedTask.responsibility : "Unassigned"
    };
  });
}
