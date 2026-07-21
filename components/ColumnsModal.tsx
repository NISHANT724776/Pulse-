"use client";

import { useState } from "react";
import { Columns3, X } from "lucide-react";

export default function ColumnsModal({ columns, visibleColumns, onAdd, onRemove, onToggleVisibility, onClose }: { columns: string[]; visibleColumns: string[]; onAdd: (name: string) => void; onRemove: (name: string) => void; onToggleVisibility: (name: string) => void; onClose: () => void }) {
  const [name, setName] = useState("");
  return (
    <div className="modal-wrap">
      <div className="modal-scrim" onClick={onClose} />
      <div className="modal small-modal">
        <div className="modal-head">
          <div>
            <span className="modal-icon"><Columns3 size={20} /></span>
            <div>
              <h2>Custom columns</h2>
              <p>Shape Pulse around your workflow.</p>
            </div>
          </div>
          <button className="icon-button" onClick={onClose}><X size={20} /></button>
        </div>
        <div className="modal-body">
          <div className="column-list">
            {columns.map(c => (
              <div key={c}>
                <label className="column-toggle">
                  <input type="checkbox" checked={visibleColumns.includes(c)} onChange={() => onToggleVisibility(c)} />
                  <span>{c}</span>
                </label>
                <button onClick={() => onRemove(c)}><X size={16} /></button>
              </div>
            ))}
          </div>
          <label>New column name<div className="input-action"><input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Project" /><button onClick={() => { onAdd(name); setName(""); }}>Add</button></div></label>
        </div>
        <div className="modal-actions"><button className="primary-button" onClick={onClose}>Done</button></div>
      </div>
    </div>
  );
}
