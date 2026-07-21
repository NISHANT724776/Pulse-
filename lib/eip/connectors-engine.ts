export interface ExternalConnector {
  id: string;
  name: string;
  type: "SQL Server" | "MySQL" | "PostgreSQL" | "Oracle" | "SQLite" | "MongoDB" | "REST API" | "Google Sheets" | "SharePoint";
  host: string;
  database: string;
  status: "Connected" | "Disconnected" | "Testing";
  lastSynced: string;
  encryptedCredentials: string;
}

export const INITIAL_CONNECTORS: ExternalConnector[] = [
  {
    id: "conn-1",
    name: "Production PostgreSQL Warehouse",
    type: "PostgreSQL",
    host: "db.internal.pulse.corp:5432",
    database: "engineering_dw",
    status: "Connected",
    lastSynced: "2026-07-21 11:30 AM",
    encryptedCredentials: "••••••••••••••••"
  },
  {
    id: "conn-2",
    name: "Jira REST Integration API",
    type: "REST API",
    host: "https://pulse.atlassian.net/rest/api/3",
    database: "v3",
    status: "Connected",
    lastSynced: "2026-07-21 12:15 PM",
    encryptedCredentials: "••••••••••••••••"
  },
  {
    id: "conn-3",
    name: "Legacy SQL Server Database",
    type: "SQL Server",
    host: "10.0.4.12:1433",
    database: "legacy_timesheets",
    status: "Disconnected",
    lastSynced: "2026-07-15 04:00 PM",
    encryptedCredentials: "••••••••••••••••"
  }
];

export function testConnectorConnection(connector: ExternalConnector): Promise<boolean> {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(true);
    }, 800);
  });
}
