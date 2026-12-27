export const TASK_STATUSES = ['backlog', 'todo', 'in-progress', 'in-review', 'done'] as const
export type TaskStatus = (typeof TASK_STATUSES)[number]

export const PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const
export type Priority = (typeof PRIORITIES)[number]

export const PROJECT_STATUSES = ['planning', 'active', 'on-hold', 'completed'] as const
export type ProjectStatus = (typeof PROJECT_STATUSES)[number]

export interface Task {
  id: string
  title: string
  description: string
  projectId: string
  status: TaskStatus
  priority: Priority
  /** Member id, or '' when unassigned. */
  assignee: string
  /** yyyy-MM-dd, or '' when there is no deadline. */
  dueDate: string
  /** yyyy-MM-dd: the day you plan to work on it (shown on the calendar). */
  scheduledDate: string
  tags: string[]
  createdAt: string
  updatedAt: string
  /** Set when the task enters "done". Drives all productivity analytics. */
  completedAt: string | null
}

export type TaskInput = Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'completedAt'>

export interface Project {
  id: string
  name: string
  description: string
  status: ProjectStatus
  priority: Priority
  startDate: string
  deadline: string
  color: string
  memberIds: string[]
  createdAt: string
  updatedAt: string
}

export type ProjectInput = Omit<Project, 'id' | 'createdAt' | 'updatedAt'>

export type ActivityKind = 'created' | 'updated' | 'completed' | 'moved' | 'deleted'

export interface Activity {
  id: string
  kind: ActivityKind
  actorId: string
  /** Text that follows the actor's name, e.g. "completed “Fix login”". */
  message: string
  projectId: string
  createdAt: string
}

export interface Member {
  id: string
  name: string
  role: string
  color: string
}

export type Theme = 'light' | 'dark' | 'system'
export type TaskView = 'table' | 'list'
export type ProjectView = 'grid' | 'list'

export interface Settings {
  name: string
  email: string
  avatarColor: string
  theme: Theme
  workspaceName: string
  defaultPriority: Priority
  weekStartsOn: 0 | 1
  taskView: TaskView
  projectView: ProjectView
  actionToasts: boolean
  deadlineReminders: boolean
  sidebarCollapsed: boolean
}
