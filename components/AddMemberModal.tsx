"use client";

import { useState } from "react";
import { UserPlus, X } from "lucide-react";
import type { Member } from "@/lib/types";

export default function AddMemberModal({ onClose, onAdded }: { onClose: () => void; onAdded: (member: Member) => void }) {
  const [form, setForm] = useState({ name: "", username: "", email: "", title: "Business Analyst", password: "Pulse@123", color: "#60a5fa" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function field(name: string, value: string) {
    setForm(current => ({ ...current, [name]: value }));
  }

  async function submit() {
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to add member.");
      onAdded(data.member);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to add member.");
      setSaving(false);
    }
  }

  return (
    <div className="modal-wrap">
      <div className="modal-scrim" onClick={onClose} />
      <div className="modal">
        <div className="modal-head">
          <div>
            <span className="modal-icon"><UserPlus size={20} /></span>
            <div>
              <h2>Add team member</h2>
              <p>Create secure Pulse access for a new analyst.</p>
            </div>
          </div>
          <button className="icon-button" onClick={onClose}><X size={20} /></button>
        </div>
        <div className="modal-body">
          <div className="form-grid">
            <label>Full name<input autoFocus value={form.name} onChange={event => field("name", event.target.value)} placeholder="Full name" /></label>
            <label>Job title<input value={form.title} onChange={event => field("title", event.target.value)} /></label>
            <label>Username<input value={form.username} onChange={event => field("username", event.target.value.toLowerCase().replace(/\s/g, "."))} placeholder="firstname.lastname" /></label>
            <label>Email<input type="email" value={form.email} onChange={event => field("email", event.target.value)} placeholder="name@company.com" /></label>
            <label>Initial password<input value={form.password} onChange={event => field("password", event.target.value)} /></label>
            <label>Avatar color<input className="color-input" type="color" value={form.color} onChange={event => field("color", event.target.value)} /></label>
          </div>
          {error && <div className="login-error">{error}</div>}
        </div>
        <div className="modal-actions">
          <button className="outline-button" onClick={onClose}>Cancel</button>
          <button className="primary-button" disabled={saving} onClick={submit}><UserPlus size={16} />{saving ? "Adding..." : "Add member"}</button>
        </div>
      </div>
    </div>
  );
}
