import type { Member, Task } from "@/lib/types";

export interface SQLTableSchema {
  name: string;
  description: string;
  columns: { name: string; type: "string" | "number" | "boolean" | "date"; description: string }[];
}

export const VIRTUAL_SCHEMAS: SQLTableSchema[] = [
  {
    name: "tasks",
    description: "Engineering and business analysis tasks tracking table",
    columns: [
      { name: "id", type: "string", description: "Unique task identifier" },
      { name: "issueId", type: "string", description: "Jira / Issue ticket key (e.g. BA-2041)" },
      { name: "description", type: "string", description: "Task summary description" },
      { name: "category", type: "string", description: "Task category (e.g. Business Requirements, UAT)" },
      { name: "taskStatus", type: "string", description: "Status: Pending | In Progress | Completed | Blocked" },
      { name: "responsibility", type: "string", description: "Assigned owner name" },
      { name: "ownerId", type: "string", description: "Assigned owner user ID" },
      { name: "organization", type: "string", description: "Department or team name" },
      { name: "date", type: "string", description: "Creation date" },
      { name: "targetDate", type: "string", description: "Target completion date" },
      { name: "actualDate", type: "string", description: "Actual completion date" },
      { name: "remarks", type: "string", description: "Task remarks or blocker notes" }
    ]
  },
  {
    name: "members",
    description: "Team members and engineers directory",
    columns: [
      { name: "id", type: "string", description: "User ID" },
      { name: "name", type: "string", description: "Full member name" },
      { name: "username", type: "string", description: "System username" },
      { name: "email", type: "string", description: "User email address" },
      { name: "role", type: "string", description: "Role: admin | user" },
      { name: "title", type: "string", description: "Job title or position" }
    ]
  },
  {
    name: "projects",
    description: "Engineering projects and initiatives",
    columns: [
      { name: "id", type: "string", description: "Project ID" },
      { name: "name", type: "string", description: "Project name" },
      { name: "organization", type: "string", description: "Organization unit" },
      { name: "health", type: "string", description: "Health score: On Track | At Risk | Delayed" },
      { name: "taskCount", type: "number", description: "Total associated tasks count" }
    ]
  },
  {
    name: "work_logs",
    description: "Recorded work logs and time tracking records",
    columns: [
      { name: "id", type: "string", description: "Work log ID" },
      { name: "taskId", type: "string", description: "Associated Task ID" },
      { name: "user", type: "string", description: "Engineer name" },
      { name: "hours", type: "number", description: "Hours logged" },
      { name: "logDate", type: "string", description: "Log date" },
      { name: "activityType", type: "string", description: "Coding | Review | Meeting | Analysis" }
    ]
  }
];

export interface SQLExecutionResult {
  success: boolean;
  columns: string[];
  rows: Record<string, unknown>[];
  executionTimeMs: number;
  rowCount: number;
  queryPlan?: string[];
  error?: string;
}

export function executeSQLQuery(
  sql: string,
  tasks: Task[],
  members: Member[]
): SQLExecutionResult {
  const startTime = performance.now();
  const trimmed = sql.trim().replace(/;\s*$/, "");

  if (!trimmed) {
    return {
      success: false,
      columns: [],
      rows: [],
      executionTimeMs: 0,
      rowCount: 0,
      error: "Empty query string provided."
    };
  }

  try {
    const explainMode = /^EXPLAIN\s+/i.test(trimmed);
    const cleanSql = trimmed.replace(/^EXPLAIN\s+/i, "");

    const fromMatch = cleanSql.match(/FROM\s+([a-zA-Z0-9_]+)/i);
    const tableName = fromMatch ? fromMatch[1].toLowerCase() : "tasks";

    let rawData: Record<string, unknown>[] = [];
    if (tableName === "tasks") {
      rawData = tasks.map(t => ({
        id: t.id,
        issueId: t.issueId,
        description: t.description,
        category: t.category,
        taskStatus: t.taskStatus,
        responsibility: t.responsibility,
        ownerId: t.ownerId,
        organization: t.organization,
        date: t.date,
        targetDate: t.targetDate,
        actualDate: t.actualDate || "N/A",
        remarks: t.remarks || "None"
      }));
    } else if (tableName === "members") {
      rawData = members.map(m => ({
        id: m.id,
        name: m.name,
        username: m.username,
        email: m.email,
        role: m.role,
        title: m.title
      }));
    } else if (tableName === "projects") {
      const orgs = Array.from(new Set(tasks.map(t => t.organization)));
      rawData = orgs.map((org, index) => {
        const orgTasks = tasks.filter(t => t.organization === org);
        const blocked = orgTasks.filter(t => t.taskStatus === "Blocked").length;
        return {
          id: `proj-${index + 1}`,
          name: `${org} Revamp`,
          organization: org,
          health: blocked > 0 ? "At Risk" : "On Track",
          taskCount: orgTasks.length
        };
      });
    } else if (tableName === "work_logs") {
      rawData = tasks.map((t, idx) => ({
        id: `wl-${idx + 1}`,
        taskId: t.issueId,
        user: t.responsibility,
        hours: t.taskStatus === "Completed" ? 8 : t.taskStatus === "In Progress" ? 5 : 2,
        logDate: t.date,
        activityType: t.category.includes("Analysis") ? "Analysis" : t.category.includes("UAT") ? "Review" : "Coding"
      }));
    } else {
      throw new Error(`Table '${tableName}' does not exist in schema. Available: tasks, members, projects, work_logs`);
    }

    const whereMatch = cleanSql.match(/WHERE\s+(.*?)(?:GROUP BY|ORDER BY|LIMIT|$)/i);
    let filteredData = [...rawData];

    if (whereMatch) {
      const clause = whereMatch[1].trim();
      if (/taskStatus\s*=\s*'([^']+)'/i.test(clause)) {
        const val = clause.match(/taskStatus\s*=\s*'([^']+)'/i)![1];
        filteredData = filteredData.filter(r => String(r.taskStatus).toLowerCase() === val.toLowerCase());
      } else if (/responsibility\s*=\s*'([^']+)'/i.test(clause)) {
        const val = clause.match(/responsibility\s*=\s*'([^']+)'/i)![1];
        filteredData = filteredData.filter(r => String(r.responsibility).toLowerCase().includes(val.toLowerCase()));
      } else if (/organization\s*=\s*'([^']+)'/i.test(clause)) {
        const val = clause.match(/organization\s*=\s*'([^']+)'/i)![1];
        filteredData = filteredData.filter(r => String(r.organization).toLowerCase().includes(val.toLowerCase()));
      }
    }

    const groupByMatch = cleanSql.match(/GROUP BY\s+([a-zA-Z0-9_]+)/i);
    if (groupByMatch) {
      const groupCol = groupByMatch[1];
      const grouped: Record<string, Record<string, unknown>> = {};

      filteredData.forEach(row => {
        const key = String(row[groupCol] || "Unassigned");
        if (!grouped[key]) {
          grouped[key] = { [groupCol]: key, total_count: 0, completed_count: 0 };
        }
        (grouped[key].total_count as number)++;
        if (row.taskStatus === "Completed") {
          (grouped[key].completed_count as number)++;
        }
      });

      filteredData = Object.values(grouped);
    }

    const orderByMatch = cleanSql.match(/ORDER BY\s+([a-zA-Z0-9_]+)\s*(ASC|DESC)?/i);
    if (orderByMatch) {
      const col = orderByMatch[1];
      const dir = (orderByMatch[2] || "ASC").toUpperCase();
      filteredData.sort((a, b) => {
        const valA = a[col] ?? "";
        const valB = b[col] ?? "";
        if (valA < valB) return dir === "ASC" ? -1 : 1;
        if (valA > valB) return dir === "ASC" ? 1 : -1;
        return 0;
      });
    }

    const limitMatch = cleanSql.match(/LIMIT\s+(\d+)/i);
    if (limitMatch) {
      const limit = parseInt(limitMatch[1], 10);
      filteredData = filteredData.slice(0, limit);
    }

    const selectMatch = cleanSql.match(/SELECT\s+(.*?)\s+FROM/i);
    let columns: string[] = [];
    if (selectMatch) {
      const colStr = selectMatch[1].trim();
      if (colStr === "*") {
        columns = filteredData.length > 0 ? Object.keys(filteredData[0]) : VIRTUAL_SCHEMAS.find(s => s.name === tableName)?.columns.map(c => c.name) || [];
      } else {
        columns = colStr.split(",").map(c => c.trim().replace(/^.*?\s+AS\s+/i, ""));
      }
    } else {
      columns = filteredData.length > 0 ? Object.keys(filteredData[0]) : [];
    }

    const endTime = performance.now();
    const executionTimeMs = parseFloat((endTime - startTime).toFixed(2));

    const plan = [
      `1. Scan virtual table '${tableName}' (Total rows: ${rawData.length})`,
      whereMatch ? `2. Filter rows using expression: ${whereMatch[1]}` : "2. No WHERE clause specified (Full Table Scan)",
      groupByMatch ? `3. Group dataset by column '${groupByMatch[1]}'` : "3. No aggregation group applied",
      orderByMatch ? `4. Sort result set by column '${orderByMatch[1]}' (${orderByMatch[2] || 'ASC'})` : "4. Default order retained",
      `5. Return ${filteredData.length} records in ${executionTimeMs} ms`
    ];

    if (explainMode) {
      return {
        success: true,
        columns: ["Step", "Execution Plan Details"],
        rows: plan.map((p, idx) => ({ Step: idx + 1, "Execution Plan Details": p })),
        executionTimeMs,
        rowCount: plan.length,
        queryPlan: plan
      };
    }

    return {
      success: true,
      columns,
      rows: filteredData,
      executionTimeMs,
      rowCount: filteredData.length,
      queryPlan: plan
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "SQL Execution Syntax Error";
    return {
      success: false,
      columns: [],
      rows: [],
      executionTimeMs: parseFloat((performance.now() - startTime).toFixed(2)),
      rowCount: 0,
      error: errorMsg
    };
  }
}
