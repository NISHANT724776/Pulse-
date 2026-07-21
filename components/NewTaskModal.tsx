"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import type { Member, Task, TaskStatus } from "@/lib/types";

export default function NewTaskModal({ owner, currentUser, customColumns, onClose, onAdd }: { owner: Member; currentUser: Member; customColumns: string[]; onClose: () => void; onAdd: (task: Task) => void }) {
  const [description, setDescription] = useState("");
  const [issueId, setIssueId] = useState(`BA-${2052 + Math.floor(Math.random() * 100)}`);
  const [status, setStatus] = useState<TaskStatus>("Pending");
  const [category, setCategory] = useState("Business Requirements");
  const [organization, setOrganization] = useState("Business Analysis");
  const [targetDate, setTargetDate] = useState("2026-07-21");

  function submit() {
    if (!description.trim()) return;
    onAdd({
      id: crypto.randomUUID(),
      ownerId: owner.id,
      date: new Date().toISOString().slice(0, 10),
      issueId,
      description,
      category,
      specStatus: "Draft",
      responsibility: owner.name,
      taskStatus: status,
      organization,
      targetDate,
      revisedDate: "",
      actualDate: "",
      remarks: "",
      customFields: Object.fromEntries(customColumns.map(c => [c, ""])),
      attachments: [],
      comments: [],
      activity: [{
        id: crypto.randomUUID(),
        user: currentUser.name,
        field: "Task",
        oldValue: "",
        newValue: "Created",
        createdAt: new Date().toISOString(),
      }],
    });
  }

  return (
    <div className="modal-wrap">
      <div className="modal-scrim" onClick={onClose} />
      <div className="modal">
        <div className="modal-head">
          <div>
            <span className="modal-icon"><Plus size={20} /></span>
            <div>
              <h2>Create a new task</h2>
              <p>Add work to {owner.name}&apos;s task list.</p>
            </div>
          </div>
          <button className="icon-button" onClick={onClose}><X size={20} /></button>
        </div>
        <div className="modal-body">
          <label className="wide">
            Task description
            <textarea autoFocus value={description} onChange={e => setDescription(e.target.value)} placeholder="What needs to be done?" />
          </label>
          <div className="form-grid">
            <label>Issue ID<input value={issueId} onChange={e => setIssueId(e.target.value)} /></label>
            <label>Status<select value={status} onChange={e => setStatus(e.target.value as TaskStatus)}><option>Pending</option><option>In Progress</option><option>Completed</option><option>Blocked</option></select></label>
            <label>Category<input value={category} onChange={e => setCategory(e.target.value)} /></label>
            <label>Organization<input value={organization} onChange={e => setOrganization(e.target.value)} /></label>
            <label>Target date<input type="date" value={targetDate} onChange={e => setTargetDate(e.target.value)} /></label>
            <label>Responsibility<input value={owner.name} disabled /></label>
          </div>
        </div>
        <div className="modal-actions">
          <button className="outline-button" onClick={onClose}>Cancel</button>
          <button className="primary-button" onClick={submit}><Plus size={16} /> Create task</button>
        </div>
      </div>
    </div>
  );
}
