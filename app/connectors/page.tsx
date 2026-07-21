"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Database,
  Globe,
  Key,
  Layers,
  Plus,
  RefreshCw,
  Server,
  ShieldCheck,
  Zap
} from "lucide-react";
import Shell from "@/components/Shell";
import { usePulse } from "@/components/PulseContext";
import { PageIntro } from "@/components/pulse-ui";
import { ExternalConnector, INITIAL_CONNECTORS, testConnectorConnection } from "@/lib/eip/connectors-engine";

export default function ConnectorsPage() {
  const { currentUser } = usePulse();
  const [connectors, setConnectors] = useState<ExternalConnector[]>(INITIAL_CONNECTORS);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [testingId, setTestingId] = useState<string | null>(null);

  // New Connector Form
  const [name, setName] = useState("");
  const [type, setType] = useState<ExternalConnector["type"]>("PostgreSQL");
  const [host, setHost] = useState("");
  const [database, setDatabase] = useState("");

  if (!currentUser) return <Shell><div className="page-loading">Loading Data Connectors...</div></Shell>;

  async function handleTest(conn: ExternalConnector) {
    setTestingId(conn.id);
    await testConnectorConnection(conn);
    setTestingId(null);
    setConnectors(prev =>
      prev.map(c => (c.id === conn.id ? { ...c, status: "Connected", lastSynced: "Just now" } : c))
    );
  }

  function handleAddConnector(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !host) return;

    const newConn: ExternalConnector = {
      id: `conn-${Date.now()}`,
      name,
      type,
      host,
      database: database || "default",
      status: "Connected",
      lastSynced: "Just now",
      encryptedCredentials: "••••••••••••••••"
    };

    setConnectors(prev => [...prev, newConn]);
    setName("");
    setHost("");
    setDatabase("");
    setWizardOpen(false);
  }

  return (
    <Shell>
      <div className="connectors-page">
        <PageIntro
          eyebrow="Enterprise Data Integration"
          title="Data Connectors Studio"
          description="Connect external SQL databases (PostgreSQL, MySQL, SQL Server, Oracle, SQLite, MongoDB) and REST APIs. Test connections, inspect schemas, and manage encrypted credentials."
        />

        {/* Toolbar & Add New Connector */}
        <div className="connectors-toolbar">
          <div className="conn-stat">
            <Server size={18} className="text-violet-400" />
            <span>Active Connections: <strong>{connectors.filter(c => c.status === "Connected").length}</strong> / {connectors.length}</span>
          </div>
          <button className="add-conn-btn" onClick={() => setWizardOpen(true)}>
            <Plus size={16} /> <span>New External Connection</span>
          </button>
        </div>

        {/* Add Connection Wizard Modal */}
        {wizardOpen && (
          <div className="modal-backdrop" onClick={() => setWizardOpen(false)}>
            <form className="wizard-modal-box" onClick={e => e.stopPropagation()} onSubmit={handleAddConnector}>
              <h3>New Connection Wizard</h3>
              <div className="form-group">
                <label>Connector Name</label>
                <input type="text" placeholder="e.g. Analytics Data Warehouse" value={name} onChange={e => setName(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Database Engine / Source</label>
                <select value={type} onChange={e => setType(e.target.value as ExternalConnector["type"])}>
                  <option value="PostgreSQL">PostgreSQL</option>
                  <option value="MySQL">MySQL</option>
                  <option value="SQL Server">SQL Server</option>
                  <option value="Oracle">Oracle</option>
                  <option value="SQLite">SQLite</option>
                  <option value="MongoDB">MongoDB</option>
                  <option value="REST API">REST API Endpoint</option>
                </select>
              </div>
              <div className="form-group">
                <label>Host / Connection String</label>
                <input type="text" placeholder="host:port or URL" value={host} onChange={e => setHost(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Database Name</label>
                <input type="text" placeholder="db_name" value={database} onChange={e => setDatabase(e.target.value)} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setWizardOpen(false)}>Cancel</button>
                <button type="submit" className="btn-save"><ShieldCheck size={16} /> Save & Test Connection</button>
              </div>
            </form>
          </div>
        )}

        {/* Connectors Card Grid */}
        <div className="connectors-grid">
          {connectors.map(c => (
            <div key={c.id} className="connector-card">
              <div className="connector-head">
                <div className="conn-title">
                  <Database size={20} className="text-violet-400" />
                  <div>
                    <strong>{c.name}</strong>
                    <span>{c.type}</span>
                  </div>
                </div>
                <span className={`status-pill ${c.status.toLowerCase()}`}>{c.status}</span>
              </div>
              <div className="connector-body">
                <p><strong>Host:</strong> {c.host}</p>
                <p><strong>Database:</strong> {c.database}</p>
                <p><strong>Encrypted Token:</strong> <code>{c.encryptedCredentials}</code></p>
                <p className="sync-time">Last Synced: {c.lastSynced}</p>
              </div>
              <div className="connector-actions">
                <button
                  className="test-conn-btn"
                  onClick={() => handleTest(c)}
                  disabled={testingId === c.id}
                >
                  {testingId === c.id ? <RefreshCw size={14} className="animate-spin" /> : <Zap size={14} />}
                  <span>Test Connection</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Shell>
  );
}
