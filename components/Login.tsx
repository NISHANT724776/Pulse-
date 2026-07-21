"use client";

import { useState } from "react";
import { ArrowLeft, Activity, BarChart3, Bot, CircleHelp, Search, Sparkles, Users } from "lucide-react";
import { Logo } from "@/components/pulse-ui";
import type { Member, Role } from "@/lib/types";

type LoginProps = {
  onLogin: (member: Member) => void;
};

export default function Login({ onLogin }: LoginProps) {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!selectedRole || !username.trim() || !password) {
      setError("Enter your username and password.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: selectedRole, username: username.trim(), password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to sign in.");
      onLogin(data.user);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-art">
        <div className="ambient ambient-one" />
        <div className="ambient ambient-two" />
        <div className="login-brand">
          <Logo />
          <span className="live-pill"><i /> MongoDB connected</span>
        </div>
        <div className="hero-copy">
          <span className="eyebrow"><Sparkles size={14} /> Business analysis command center</span>
          <h1>Make every task<br /><em>tell a story.</em></h1>
          <p>Track delivery, uncover team insights, and ask Pulse questions grounded in your real task data.</p>
          <div className="hero-proof">
            <div className="face-stack">
              <span className="face">G</span>
              <span className="face">A</span>
              <span className="face">R</span>
            </div>
            <div>
              <strong>Your analysis team, in sync</strong>
              <span>Tasks, comments, analytics and answers — live</span>
            </div>
          </div>
        </div>
        <div className="floating-card float-a">
          <span className="float-icon success"><BarChart3 size={16} /></span>
          <div><strong>Delivery insight ready</strong><small>Completion is up this week</small></div>
        </div>
        <div className="floating-card float-b">
          <span className="float-icon violet"><Bot size={16} /></span>
          <div><strong>Ask Pulse</strong><small>“What should I focus on today?”</small></div>
        </div>
        <p className="art-footer">Built for Gaurav Sharma&apos;s Business Analysis team.</p>
      </section>
      <section className="login-form-side">
        <div className="mobile-logo"><Logo /></div>
        <div className="login-box">
          <div className="login-heading">
            <span className="wave">∴</span>
            <h2>{selectedRole ? `Sign in as ${selectedRole === "admin" ? "Admin" : "Team Member"}` : "Choose your role"}</h2>
            <p>{selectedRole ? "Use your assigned Pulse credentials." : "Select how you work with Pulse."}</p>
          </div>
          {!selectedRole ? (
            <div className="role-picker">
              <button onClick={() => setSelectedRole("admin")}>
                <span className="role-icon admin-role"><Users size={22} /></span>
                <div><strong>Admin</strong><small>Team oversight, analytics and member management</small></div>
                <ArrowLeft size={18} />
              </button>
              <button onClick={() => setSelectedRole("user")}>
                <span className="role-icon member-role"><Activity size={22} /></span>
                <div><strong>Team Member</strong><small>Your tasks, insights, comments and Ask Pulse</small></div>
                <ArrowLeft size={18} />
              </button>
            </div>
          ) : (
            <>
              <button className="login-back" onClick={() => { setSelectedRole(null); setError(""); }}><ArrowLeft size={15} /> Change role</button>
              <label>
                Username
                <input value={username} onChange={event => setUsername(event.target.value)} onKeyDown={event => event.key === "Enter" && submit()} placeholder={selectedRole === "admin" ? "gaurav.sharma" : "your.username"} autoFocus />
              </label>
              <label>
                Password
                <input value={password} onChange={event => setPassword(event.target.value)} onKeyDown={event => event.key === "Enter" && submit()} type="password" placeholder="Enter your password" />
              </label>
              {error && <div className="login-error">{error}</div>}
              <button className="primary-button login-submit" disabled={loading} onClick={submit}>{loading ? "Signing in..." : "Sign in to Pulse"}</button>
              <div className="credential-hint"><strong>Initial access</strong><span>Username: {selectedRole === "admin" ? "gaurav.sharma" : "arun.semwal"}</span><span>Password: Pulse@123</span></div>
            </>
          )}
          <p className="terms">Access is restricted to authorized Pulse team members.</p>
        </div>
      </section>
    </main>
  );
}
