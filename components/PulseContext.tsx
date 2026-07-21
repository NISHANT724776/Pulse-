"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { initialNotifications, initialTasks, members } from "@/lib/demo-data";
import type { Member, Notification, Role, Task } from "@/lib/types";

type PulseContextValue = {
  currentUser: Member | null;
  login: (user: Member) => void;
  logout: () => void;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  notifications: Notification[];
  setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>;
  teamMembers: Member[];
  setTeamMembers: React.Dispatch<React.SetStateAction<Member[]>>;
  selectedOwner: string;
  setSelectedOwner: React.Dispatch<React.SetStateAction<string>>;
  activeTaskId: string | null;
  setActiveTaskId: React.Dispatch<React.SetStateAction<string | null>>;
  dataReady: boolean;
};

const PulseContext = createContext<PulseContextValue | undefined>(undefined);

export function PulseProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<Member | null>(null);
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);
  const [teamMembers, setTeamMembers] = useState<Member[]>(members);
  const [selectedOwner, setSelectedOwner] = useState("user-arun");
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [dataReady, setDataReady] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("pulse-mongo-state-v2");
    if (!saved) {
      setCurrentUser(members[0]);
      return;
    }
    try {
      const parsed = JSON.parse(saved);
      setTasks(parsed.tasks || initialTasks);
      setNotifications(parsed.notifications || initialNotifications);
      setTeamMembers(parsed.members || members);
      setCurrentUser(parsed.currentUser || members[0]);
    } catch {
      setCurrentUser(members[0]);
    }
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    Promise.all([
      fetch("/api/tasks").then(response => response.ok ? response.json() : null),
      fetch("/api/team").then(response => response.ok ? response.json() : null),
    ]).then(([taskData, teamData]) => {
      if (taskData?.mode !== "local" && taskData?.tasks) setTasks(taskData.tasks);
      if (teamData?.members) setTeamMembers(teamData.members);
      setDataReady(true);
    }).catch(() => setDataReady(true));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem("pulse-mongo-state-v2", JSON.stringify({ tasks, notifications, members: teamMembers, currentUser }));
    if (!dataReady || !currentUser) return;
    const timer = setTimeout(() => {
      fetch("/api/tasks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tasks: currentUser.role === "admin" ? tasks : tasks.filter(task => task.ownerId === currentUser.id) }),
      }).catch(() => undefined);
    }, 600);
    return () => clearTimeout(timer);
  }, [tasks, notifications, teamMembers, dataReady, currentUser]);

  function login(user: Member) {
    setCurrentUser(user);
    setSelectedOwner(user.role === "admin" ? "user-arun" : user.id);
    setActiveTaskId(null);
  }

  function logout() {
    setCurrentUser(null);
    setDataReady(false);
    setSelectedOwner("user-arun");
    setActiveTaskId(null);
  }

  const value = useMemo(() => ({
    currentUser,
    login,
    logout,
    tasks,
    setTasks,
    notifications,
    setNotifications,
    teamMembers,
    setTeamMembers,
    selectedOwner,
    setSelectedOwner,
    activeTaskId,
    setActiveTaskId,
    dataReady,
  }), [currentUser, tasks, notifications, teamMembers, selectedOwner, activeTaskId, dataReady]);

  return <PulseContext.Provider value={value}>{children}</PulseContext.Provider>;
}

export function usePulse() {
  const context = useContext(PulseContext);
  if (!context) throw new Error("usePulse must be used within PulseProvider");
  return context;
}
