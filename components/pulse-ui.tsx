"use client";

import type { Member, TaskStatus } from "@/lib/types";
import { Activity, ArrowLeft, BarChart3, Bot, Check, CircleHelp, Sparkles, Zap } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export const statusColors: Record<TaskStatus, string> = {
  Completed: "#52d6b5",
  "In Progress": "#9b7df5",
  Pending: "#f2bd68",
  Blocked: "#fb7185",
};

const trend = [
  { day: "Fri", completed: 4, total: 7 },
  { day: "Sat", completed: 3, total: 5 },
  { day: "Sun", completed: 2, total: 4 },
  { day: "Mon", completed: 7, total: 10 },
  { day: "Tue", completed: 6, total: 9 },
  { day: "Wed", completed: 9, total: 11 },
  { day: "Thu", completed: 8, total: 12 },
];

export function Avatar({ member, small = false }: { member: Member; small?: boolean }) {
  return <span className={`avatar ${small ? "avatar-sm" : ""}`} style={{ background: `${member.color}22`, color: member.color }}>{member.initials}</span>;
}

export function Logo() {
  return <div className="logo"><span className="logo-mark"><Zap size={18} fill="currentColor" /></span><span>pulse</span></div>;
}

export function StatCard({ label, value, detail, icon, tone }: { label: string; value: string | number; detail: string; icon: React.ReactNode; tone: string }) {
  return <article className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-detail">{detail}</div></article>;
}

export function StatusPill({ status }: { status: TaskStatus }) {
  return (
    <span className={`status-pill status-${status.toLowerCase().replace(" ", "-")}`}>
      <span className="status-avatar" aria-hidden="true" />
      {status}
    </span>
  );
}

export function CompletionRing({ percent, color = "#9b7df5", size = 68 }: { percent: number; color?: string; size?: number }) {
  const radius = 26;
  const circum = 2 * Math.PI * radius;
  return <div className="ring-wrap" style={{ width: size, height: size }}><svg viewBox="0 0 64 64"><circle className="ring-bg" cx="32" cy="32" r={radius} /><circle className="ring-value" cx="32" cy="32" r={radius} stroke={color} strokeDasharray={circum} strokeDashoffset={circum * (1 - percent / 100)} /></svg><strong>{percent}%</strong></div>;
}

export function EmptyState({ text }: { text: string }) {
  return <div className="empty"><Check size={22} /><strong>All clear</strong><span>{text}</span></div>;
}

export function formatTime(value: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(value));
}

export function PageIntro({ eyebrow, title, description, onBack, action }: { eyebrow: string; title: string; description: string; onBack?: () => void; action?: React.ReactNode }) {
  return <div className="page-heading"><div>{onBack && <button className="page-back" onClick={onBack}><ArrowLeft size={14} /> Back to dashboard</button>}<span className="eyebrow purple"><i /> {eyebrow}</span><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

export function TrendChart() {
  return <div className="chart-box"><ResponsiveContainer width="100%" height="100%"><AreaChart data={trend} margin={{ top: 10, right: 10, left: -26, bottom: 0 }}><defs><linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#9b7df5" stopOpacity={0.32} /><stop offset="100%" stopColor="#9b7df5" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#262638" vertical={false} strokeDasharray="3 3" /><XAxis dataKey="day" stroke="#77778a" tickLine={false} axisLine={false} fontSize={12} /><YAxis stroke="#77778a" tickLine={false} axisLine={false} fontSize={12} /><Tooltip contentStyle={{ background: "#171722", border: "1px solid #303043", borderRadius: 10, fontSize: 12 }} /><Area type="monotone" dataKey="completed" stroke="#9b7df5" strokeWidth={3} fill="url(#trendFill)" /></AreaChart></ResponsiveContainer></div>;
}
