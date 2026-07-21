"use client";

import { useRef, useState } from "react";
import { Activity, Image as ImageIcon, Paperclip, Send, Video, X } from "lucide-react";
import type { Member, Notification, Role, Task } from "@/lib/types";
import { StatusPill, EmptyState, formatTime } from "@/components/pulse-ui";

export default function TaskDrawer({ task, currentUser, role, setTasks, setNotifications, onClose }: { task: Task; currentUser: Member; role: Role; setTasks: React.Dispatch<React.SetStateAction<Task[]>>; setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>; onClose: () => void }) {
  const [tab, setTab] = useState<"comments" | "activity">("comments");
  const [comment, setComment] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  function updateField(field: keyof Task, value: string) {
    setTasks(old => old.map(t => t.id === task.id ? {
      ...t,
      [field]: value,
      activity: [{
        id: crypto.randomUUID(),
        user: currentUser.name,
        field: field.toString(),
        oldValue: String(t[field]),
        newValue: value,
        createdAt: new Date().toISOString(),
      }, ...t.activity],
    } : t));
  }

  function sendComment() {
    if (!comment.trim()) return;
    const next = {
      id: crypto.randomUUID(),
      authorId: currentUser.id,
      author: currentUser.name,
      body: comment.trim(),
      createdAt: new Date().toISOString(),
      isAdmin: role === "admin",
    };
    setTasks(old => old.map(t => t.id === task.id ? { ...t, comments: [...t.comments, next] } : t));
    if (role === "admin") {
      setNotifications(old => [{
        id: crypto.randomUUID(),
        userId: task.ownerId,
        taskId: task.id,
        title: `New comment from ${currentUser.name}`,
        message: comment.trim(),
        createdAt: new Date().toISOString(),
        read: false,
      }, ...old]);
    }
    setComment("");
  }

  function attach(file: File) {
    const type = file.type.startsWith("video") ? "video" : "image";
    const url = URL.createObjectURL(file);
    setTasks(old => old.map(t => t.id === task.id ? { ...t, attachments: [...t.attachments, { id: crypto.randomUUID(), name: file.name, type, url }] } : t));
  }

  return <><div className="drawer-scrim" onClick={onClose} /><aside className="task-drawer">
    <div className="drawer-head"><div><span>{task.issueId}</span><StatusPill status={task.taskStatus} /></div><button className="icon-button" onClick={onClose}><X size={20} /></button></div>
    <div className="drawer-body"><h2>{task.description}</h2><div className="drawer-fields"><label>Status<select value={task.taskStatus} onChange={e => updateField("taskStatus", e.target.value)}>{Object.keys({ Pending: "", "In Progress": "", Completed: "", Blocked: "" }).map(x => <option key={x}>{x}</option>)}</select></label><label>Target date<input type="date" value={task.targetDate} onChange={e => updateField("targetDate", e.target.value)} /></label><label>Category<input value={task.category} onChange={e => updateField("category", e.target.value)} /></label><label>Organization<input value={task.organization} onChange={e => updateField("organization", e.target.value)} /></label></div>
      <label className="remarks-box">Remarks<textarea value={task.remarks} onChange={e => updateField("remarks", e.target.value)} placeholder="Add a note..." /></label>
      <div className="attachments-head"><div><h3>Attachments</h3><span>{task.attachments.length}</span></div><button onClick={() => fileRef.current?.click()}><Paperclip size={15} /> Add file</button><input ref={fileRef} hidden type="file" accept="image/*,video/*" onChange={e => e.target.files?.[0] && attach(e.target.files[0])} /></div>
      <div className="attachment-grid">{task.attachments.map(a => <a key={a.id} href={a.url} target="_blank"><span>{a.type === "image" ? <ImageIcon size={20} /> : <Video size={20} />}</span><div><strong>{a.name}</strong><small>{a.type}</small></div></a>)}{task.attachments.length === 0 && <button className="attachment-empty" onClick={() => fileRef.current?.click()}><Paperclip size={19} /><span>Drop images or video here</span></button>}</div>
      <div className="drawer-tabs"><button className={tab === "comments" ? "active" : ""} onClick={() => setTab("comments")}>Comments <span>{task.comments.length}</span></button><button className={tab === "activity" ? "active" : ""} onClick={() => setTab("activity")}>Activity <span>{task.activity.length}</span></button></div>
      {tab === "comments" ? <div className="thread">{task.comments.map(c => <div className="comment" key={c.id}><span className={`comment-avatar ${c.isAdmin ? "admin-avatar" : ""}`}>{c.author.split(" ").map(x => x[0]).join("")}</span><div><div className="comment-meta"><strong>{c.author}</strong>{c.isAdmin && <span>Admin</span>}<time>{formatTime(c.createdAt)}</time></div><p>{c.body}</p><button>Reply</button></div></div>)}{task.comments.length === 0 && <EmptyState text="Start the conversation about this task." />}<div className="comment-compose"><span className="comment-avatar">{currentUser.initials}</span><div><textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="Write a comment or reply..." onKeyDown={e => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter") sendComment(); }} /><div><button><Paperclip size={15} /></button><span>⌘ + Enter to send</span><button className="send-button" onClick={sendComment}><Send size={15} /> Send</button></div></div></div></div> : <div className="activity-list">{task.activity.map(a => <div key={a.id}><span className="activity-icon"><Activity size={14} /></span><p><strong>{a.user}</strong> changed <b>{a.field}</b><small>{a.oldValue || "empty"} → {a.newValue}</small><time>{formatTime(a.createdAt)}</time></p></div>)}{task.activity.length === 0 && <EmptyState text="Edits to this task will appear here." />}</div>}
    </div>
  </aside></>;
}
