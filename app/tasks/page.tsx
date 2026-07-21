"use client";

import { useRouter } from "next/navigation";
import { usePulse } from "@/components/PulseContext";
import Shell from "@/components/Shell";
import TasksPage from "@/components/TasksPage";

export default function TasksRoutePage() {
  const router = useRouter();
  const { currentUser, tasks, setTasks, notifications, setNotifications, teamMembers, selectedOwner, setSelectedOwner, activeTaskId, setActiveTaskId } = usePulse();
  if (!currentUser) return <Shell><div className="page-loading">Loading tasks...</div></Shell>;

  const owner = currentUser.role === "admin" ? teamMembers.find(member => member.id === selectedOwner) || currentUser : currentUser;

  return (
    <Shell>
      <TasksPage
        role={currentUser.role}
        currentUser={currentUser}
        owner={owner}
        team={teamMembers}
        tasks={tasks}
        setTasks={setTasks}
        activeTaskId={activeTaskId}
        setActiveTaskId={setActiveTaskId}
        setNotifications={setNotifications}
        onOwnerChange={setSelectedOwner}
        onBack={() => router.push("/dashboard")}
      />
    </Shell>
  );
}
