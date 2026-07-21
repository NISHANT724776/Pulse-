"use client";

import { useState } from "react";
import { Activity, ArrowLeft, Check, CircleHelp, ChevronRight, MessageSquare, UserPlus, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { usePulse } from "@/components/PulseContext";
import { Avatar, CompletionRing, EmptyState, StatCard, StatusPill, TrendChart } from "@/components/pulse-ui";
import AddMemberModal from "@/components/AddMemberModal";
import Shell from "@/components/Shell";

export default function DashboardPage() {
  const router = useRouter();
  const { currentUser, tasks, notifications, teamMembers, selectedOwner, setSelectedOwner, setTeamMembers, setActiveTaskId } = usePulse();
  const [showMemberModal, setShowMemberModal] = useState(false);
  if (!currentUser) return <Shell><div className="page-loading">Loading dashboard...</div></Shell>;

  const team = teamMembers.filter(member => member.role === "user");
  const todayTasks = tasks.filter(t => t.date === "2026-07-17");
  const completed = todayTasks.filter(t => t.taskStatus === "Completed").length;
  const owner = teamMembers.find(member => member.id === selectedOwner) || currentUser;
  const userTasks = tasks.filter(task => task.ownerId === currentUser.id);
  const unread = notifications.filter(notification => notification.userId === currentUser.id && !notification.read).length;

  function openTask(taskId: string) {
    setActiveTaskId(taskId);
    router.push("/tasks");
  }

  function addMember(member: typeof team[0]) {
    setTeamMembers(items => [...items, member]);
    setShowMemberModal(false);
  }

  return (
    <Shell>
      {currentUser.role === "admin" ? (
        <>
          <div className="page-heading">
            <div>
              <span className="eyebrow purple"><i /> Team overview</span>
              <h1>Good afternoon, {currentUser.name.split(" ")[0]} <span>👋</span></h1>
              <p>Here&apos;s how your team is moving today.</p>
            </div>
            <button className="primary-button" onClick={() => setShowMemberModal(true)}><UserPlus size={17} /> Add team member</button>
          </div>
          <section className="stats-grid">
            <StatCard label="Today's completion" value={`${Math.round(completed / Math.max(todayTasks.length, 1) * 100)}%`} detail={`${completed} of ${todayTasks.length} tasks complete`} icon={<Check size={20} />} tone="mint" />
            <StatCard label="Active tasks" value={todayTasks.length} detail={`Across ${team.length} team members`} icon={<Zap size={20} />} tone="violet" />
            <StatCard label="Blocked" value={todayTasks.filter(t => t.taskStatus === "Blocked").length} detail="Needs your attention" icon={<CircleHelp size={20} />} tone="rose" />
            <StatCard label="Team pulse" value="Healthy" detail="↑ 12% from last week" icon={<Activity size={20} />} tone="blue" />
          </section>
          <section className="section-block">
            <div className="section-title">
              <div><h2>Team members</h2><p>Live progress across your workspace</p></div>
              <button className="text-button">View activity <ChevronRight size={16} /></button>
            </div>
            <div className="member-grid">
              {team.map(member => {
                const mt = tasks.filter(t => t.ownerId === member.id);
                const done = mt.filter(t => t.taskStatus === "Completed").length;
                const pct = mt.length ? Math.round(done / mt.length * 100) : 0;
                return (
                  <button className="member-card" key={member.id} onClick={() => { setSelectedOwner(member.id); router.push("/tasks"); }}>
                    <div className="member-card-top"><Avatar member={member} /><span className="online-indicator" /><span className="mini-more"><ChevronRight size={18} /></span></div>
                    <h3>{member.name}</h3>
                    <p>{member.title}</p>
                    <div className="member-progress"><CompletionRing percent={pct} color={member.color} /><div><strong>{done}<small> / {mt.length}</small></strong><span>tasks complete</span></div></div>
                    <div className="mini-statuses"><span><i className="mint-dot" />{done} done</span><span><i className="amber-dot" />{mt.filter(t => t.taskStatus !== "Completed").length} open</span></div>
                    <div className="open-member">Open task list <ChevronRight size={16} /></div>
                  </button>
                );
              })}
            </div>
          </section>
          <section className="dashboard-bottom">
            <div className="panel">
              <div className="section-title"><div><h2>Team completion trend</h2><p>Completed tasks over the past 7 days</p></div><select><option>This week</option></select></div>
              <TrendChart />
            </div>
            <div className="panel">
              <div className="section-title"><div><h2>Needs attention</h2><p>Tasks blocked or past due</p></div><span className="count-badge">{tasks.filter(t => t.taskStatus === "Blocked").length}</span></div>
              {tasks.filter(t => t.taskStatus === "Blocked").map(t => <div className="attention-row" key={t.id}><span className="attn-mark" /><div><strong>{t.description}</strong><span>{t.issueId} · {t.responsibility}</span></div><ChevronRight size={17} /></div>)}
            </div>
          </section>
          {showMemberModal && <AddMemberModal onClose={() => setShowMemberModal(false)} onAdded={member => addMember(member)} />}
        </>
      ) : (
        <>
          <div className="page-heading">
            <div>
              <span className="eyebrow purple"><i /> Friday, July 17</span>
              <h1>Let&apos;s make progress, {currentUser.name.split(" ")[0]} <span>…</span></h1>
              <p>You&apos;re on track. Keep the momentum going.</p>
            </div>
            <button className="primary-button" onClick={() => { setSelectedOwner(currentUser.id); router.push("/tasks"); }}><UserPlus size={17} /> Add new task</button>
          </div>
          {unread > 0 && <button className="comment-banner" onClick={() => openTask(notifications.filter(n => !n.read)[0]?.taskId)}><span className="banner-icon"><MessageSquare size={20} /></span><div><strong>{notifications.filter(n => !n.read)[0]?.title}</strong><p>{notifications.filter(n => !n.read)[0]?.message}</p></div><span className="banner-time">12 min ago</span><ChevronRight size={18} /></button>}
          <section className="stats-grid user-stats">
            <StatCard label="Completion rate" value={`${userTasks.length ? Math.round(userTasks.filter(t => t.taskStatus === "Completed").length / userTasks.length * 100) : 0}%`} detail={`${userTasks.filter(t => t.taskStatus === "Completed").length} of ${userTasks.length} tasks complete`} icon={<Check size={20} />} tone="mint" />
            <StatCard label="In progress" value={userTasks.filter(t => t.taskStatus === "In Progress").length} detail="Keep them moving" icon={<Zap size={20} />} tone="violet" />
            <StatCard label="Due soon" value={userTasks.filter(t => t.taskStatus !== "Completed").length} detail="Over the next 3 days" icon={<CircleHelp size={20} />} tone="rose" />
            <StatCard label="Current streak" value="6 days" detail="Your personal best is 9" icon={<Activity size={20} />} tone="blue" />
          </section>
          <section className="dashboard-bottom user-bottom">
            <div className="panel status-panel"><div className="section-title"><div><h2>Task status</h2><p>Your work at a glance</p></div><button className="text-button" onClick={() => router.push("/tasks")}>View all</button></div><div className="donut-row"><div className="donut"><TrendChart /></div><div className="donut-legend">{["Completed", "In Progress", "Pending", "Blocked"].map(name => { const count = userTasks.filter(task => task.taskStatus === name).length; return <div key={name}><span><i style={{ background: name === "Completed" ? "#52d6b5" : name === "In Progress" ? "#9b7df5" : name === "Pending" ? "#f2bd68" : "#fb7185" }} />{name}</span><strong>{count}</strong></div>; })}</div></div></div>
            <div className="panel"><div className="section-title"><div><h2>7-day momentum</h2><p>Tasks completed each day</p></div><span className="trend-up">↑ 18%</span></div><TrendChart /></div>
          </section>
          <section className="panel recent-panel"><div className="section-title"><div><h2>Today&apos;s focus</h2><p>Your tasks for today</p></div><button className="text-button" onClick={() => router.push("/tasks")}>Open task list <ChevronRight size={16} /></button></div><div className="focus-list">{userTasks.filter(t => t.date === "2026-07-17").map(t => <button key={t.id} onClick={() => openTask(t.id)}><span className={`focus-check ${t.taskStatus === "Completed" ? "checked" : ""}`}>{t.taskStatus === "Completed" && <Check size={13} />}</span><div><strong>{t.description}</strong><span>{t.issueId} · {t.category}</span></div><StatusPill status={t.taskStatus} /><ChevronRight size={17} /></button>)}</div></section>
        </>
      )}
    </Shell>
  );
}
