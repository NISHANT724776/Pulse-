"use client";

import { useRouter } from "next/navigation";
import { Check, ChevronRight, MessageSquare } from "lucide-react";
import { usePulse } from "@/components/PulseContext";
import Shell from "@/components/Shell";
import { EmptyState } from "@/components/pulse-ui";

export default function NotificationsPage() {
  const router = useRouter();
  const { currentUser, notifications, setNotifications, setActiveTaskId } = usePulse();
  if (!currentUser) return <Shell><div className="page-loading">Loading notifications...</div></Shell>;

  function markRead(id: string) {
    setNotifications(items => items.map(notification => notification.id === id ? { ...notification, read: true } : notification));
  }

  function open(taskId: string, id: string) {
    markRead(id);
    setActiveTaskId(taskId);
    router.push("/tasks");
  }

  const visibleNotifications = notifications.filter(notification => currentUser.role === "admin" || notification.userId === currentUser.id);

  return (
    <Shell>
      <div>
        <div className="page-heading">
          <div>
            <span className="eyebrow purple"><i /> Stay in the loop</span>
            <h1>Notifications</h1>
            <p>Comments, mentions, and important task updates.</p>
          </div>
          <button className="outline-button" onClick={() => visibleNotifications.forEach(n => markRead(n.id))}><Check size={16} /> Mark all as read</button>
        </div>
        <div className="notification-card">
          {visibleNotifications.map(n => <button className={!n.read ? "unread" : ""} key={n.id} onClick={() => open(n.taskId, n.id)}><span className="notification-icon"><MessageSquare size={18} /></span><div><strong>{n.title}</strong><p>{n.message}</p><time>{new Intl.DateTimeFormat("en", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(n.createdAt))}</time></div>{!n.read && <i className="new-dot" />}<ChevronRight size={18} /></button>)}
          {visibleNotifications.length === 0 && <EmptyState text="You have no notifications yet." />}
        </div>
      </div>
    </Shell>
  );
}
