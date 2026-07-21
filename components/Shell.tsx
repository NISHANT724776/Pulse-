"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Activity, ArrowLeft, BarChart3, Bell, BrainCircuit, Code2, Database, FileSpreadsheet, Grid, Home, LayoutDashboard, LogOut, Menu, MessageSquare, PieChart, Search, Settings, Table2, Target, Users } from "lucide-react";
import { Avatar, Logo } from "@/components/pulse-ui";
import { usePulse } from "@/components/PulseContext";
import Login from "@/components/Login";

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { currentUser, login, logout, tasks, notifications, teamMembers } = usePulse();
  if (!currentUser) return <Login onLogin={login} />;

  const unread = notifications.filter(notification => !notification.read).length;
  const userTasks = tasks.filter(task => task.ownerId === currentUser.id);
  const pageNameMap: Record<string, string> = {
    "/dashboard": "Dashboard",
    "/tasks": "Tasks",
    "/analytics": "Task Analytics",
    "/ask": "Ask Pulse AI",
    "/notifications": "Notifications",
    "/studio": "SQL Analytics Studio",
    "/excel-analytics": "Excel Analytics Engine",
    "/dashboards": "BI Dashboard Builder",
    "/kpis": "KPI & Metric Center",
    "/reports": "Custom Report Builder",
    "/connectors": "Data Connectors",
  };
  const pageName = pageNameMap[pathname] || "Pulse EIP";

  const owner = teamMembers.find(member => member.id === currentUser.id) || currentUser;
  const taskCount = currentUser.role === "admin" ? tasks.length : userTasks.length;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-head">
          <Logo />
          <button className="icon-button mobile-close" onClick={() => setSidebarOpen(false)}><Menu size={19} /></button>
        </div>
        <nav onClick={() => setSidebarOpen(false)}>
          <span className="nav-label">Workspace</span>
          <Link href="/dashboard" className={pathname === "/dashboard" ? "active" : ""}><LayoutDashboard size={19} /> Dashboard</Link>
          <Link href="/tasks" className={pathname === "/tasks" ? "active" : ""}><Table2 size={19} /> Tasks <span className="nav-count">{taskCount}</span></Link>
          <Link href="/analytics" className={pathname === "/analytics" ? "active" : ""}><BarChart3 size={19} /> Task Analytics</Link>
          <Link href="/ask" className={pathname === "/ask" ? "active" : ""}><BrainCircuit size={19} /> Ask Pulse <span className="ai-tag">AI</span></Link>
          {currentUser.role === "admin" && <Link href="/dashboard"><Users size={19} /> Team</Link>}
          <Link href="/notifications" className={pathname === "/notifications" ? "active" : ""}><Bell size={19} /> Notifications</Link>
          
          <span className="nav-label second">Engineering Intelligence</span>
          <Link href="/studio" className={pathname === "/studio" ? "active" : ""}><Code2 size={19} /> SQL Studio</Link>
          <Link href="/excel-analytics" className={pathname === "/excel-analytics" ? "active" : ""}><FileSpreadsheet size={19} /> Excel Analytics</Link>
          <Link href="/dashboards" className={pathname === "/dashboards" ? "active" : ""}><PieChart size={19} /> BI Dashboards</Link>
          <Link href="/kpis" className={pathname === "/kpis" ? "active" : ""}><Target size={19} /> KPI Engine</Link>
          <Link href="/reports" className={pathname === "/reports" ? "active" : ""}><BarChart3 size={19} /> Custom Reports</Link>
          <Link href="/connectors" className={pathname === "/connectors" ? "active" : ""}><Database size={19} /> Data Connectors</Link>

          <span className="nav-label second">Manage</span>
          <button type="button"><Activity size={19} /> Activity log</button>
          <button type="button"><Settings size={19} /> Settings</button>
        </nav>
        <div className="sidebar-tip">
          <span><BrainCircuit size={16} /></span>
          <strong>Ask Pulse</strong>
          <p>Ask “What should I focus on?” for a task-based answer.</p>
        </div>
        <div className="sidebar-user">
          <Avatar member={currentUser} small />
          <div>
            <strong>{currentUser.name}</strong>
            <span>{currentUser.title}</span>
          </div>
          <button onClick={async () => { await logout(); router.push("/"); }} title="Log out"><LogOut size={17} /></button>
        </div>
      </aside>
      {sidebarOpen && <div className="sidebar-scrim" onClick={() => setSidebarOpen(false)} />}
      <main className="workspace">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button menu-button" onClick={() => setSidebarOpen(prev => !prev)} title="Toggle App Navigation Menu"><Grid size={18} /></button>
            {pathname !== "/dashboard" && <button className="icon-button back-button" onClick={() => router.push("/dashboard")} title="Back to dashboard"><ArrowLeft size={18} /></button>}
            <div className="crumb">
              <button className="crumb-home-btn" onClick={() => router.push("/dashboard")} title="Go to Dashboard">
                <Home size={15} />
              </button>
              <span className="crumb-separator">›</span>
              <span className="crumb-page-title">{pageName}</span>
            </div>
          </div>
          <div className="top-actions">
            <button className="search-button" onClick={() => router.push("/ask")}><Search size={18} /><span>Ask or search...</span><kbd>⌘ K</kbd></button>
            <Link href="/notifications" className="icon-button bell"><Bell size={19} />{unread > 0 && <i>{unread}</i>}</Link>
            <Avatar member={currentUser} small />
          </div>
        </header>
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}
