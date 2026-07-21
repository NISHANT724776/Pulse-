export type Role = "admin" | "user";
export type TaskStatus = "Pending" | "In Progress" | "Completed" | "Blocked";

export interface Member {
  id: string;
  name: string;
  username: string;
  email: string;
  role: Role;
  initials: string;
  color: string;
  title: string;
}

export interface Comment {
  id: string;
  authorId: string;
  author: string;
  body: string;
  createdAt: string;
  isAdmin: boolean;
}

export interface Attachment {
  id: string;
  name: string;
  type: "image" | "video";
  url: string;
}

export interface Activity {
  id: string;
  user: string;
  field: string;
  oldValue: string;
  newValue: string;
  createdAt: string;
}

export interface Task {
  id: string;
  ownerId: string;
  date: string;
  issueId: string;
  description: string;
  category: string;
  specStatus: string;
  responsibility: string;
  taskStatus: TaskStatus;
  organization: string;
  targetDate: string;
  revisedDate: string;
  actualDate: string;
  remarks: string;
  customFields: Record<string, string>;
  comments: Comment[];
  attachments: Attachment[];
  activity: Activity[];
}

export interface Notification {
  id: string;
  userId: string;
  taskId: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}
