/** Zod schemas validate both form input and whatever we read back from LocalStorage. */
import { z } from 'zod'
import { PRIORITIES, PROJECT_STATUSES, TASK_STATUSES } from '@/types'

export const taskFormSchema = z.object({
  title: z.string().trim().min(3, 'Title needs at least 3 characters').max(120, 'Keep the title under 120 characters'),
  description: z.string().max(1000, 'Keep the description under 1000 characters'),
  projectId: z.string().min(1, 'Choose a project'),
  status: z.enum(TASK_STATUSES),
  priority: z.enum(PRIORITIES),
  assignee: z.string(),
  dueDate: z.string(),
  scheduledDate: z.string(),
  tags: z.string().refine((v) => splitTags(v).length <= 5, 'Use 5 tags at most'),
})
export type TaskFormValues = z.infer<typeof taskFormSchema>

export const splitTags = (value: string) =>
  [...new Set(value.split(',').map((tag) => tag.trim().toLowerCase()).filter(Boolean))]

export const projectFormSchema = z
  .object({
    name: z.string().trim().min(3, 'Name needs at least 3 characters').max(60, 'Keep the name under 60 characters'),
    description: z.string().trim().min(10, 'Describe the project in at least 10 characters').max(500, 'Keep it under 500 characters'),
    status: z.enum(PROJECT_STATUSES),
    priority: z.enum(PRIORITIES),
    startDate: z.string().min(1, 'Pick a start date'),
    deadline: z.string().min(1, 'Pick a deadline'),
    color: z.string(),
    memberIds: z.array(z.string()).min(1, 'Add at least one member'),
  })
  .refine((v) => !v.startDate || !v.deadline || v.deadline >= v.startDate, {
    path: ['deadline'],
    message: 'Deadline cannot be before the start date',
  })
export type ProjectFormValues = z.infer<typeof projectFormSchema>

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(50, 'Keep the name under 50 characters'),
  email: z.email('Enter a valid email address'),
  workspaceName: z.string().trim().min(2, 'Enter a workspace name').max(30, 'Keep it under 30 characters'),
})
export type ProfileFormValues = z.infer<typeof profileSchema>

const storedTask = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  projectId: z.string(),
  status: z.enum(TASK_STATUSES),
  priority: z.enum(PRIORITIES),
  assignee: z.string(),
  dueDate: z.string(),
  scheduledDate: z.string(),
  tags: z.array(z.string()),
  createdAt: z.string(),
  updatedAt: z.string(),
  completedAt: z.string().nullable(),
})

const storedProject = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  status: z.enum(PROJECT_STATUSES),
  priority: z.enum(PRIORITIES),
  startDate: z.string(),
  deadline: z.string(),
  color: z.string(),
  memberIds: z.array(z.string()),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export const storedDataSchema = z.object({
  projects: z.array(storedProject),
  tasks: z.array(storedTask),
  activities: z.array(
    z.object({
      id: z.string(),
      kind: z.enum(['created', 'updated', 'completed', 'moved', 'deleted']),
      actorId: z.string(),
      message: z.string(),
      projectId: z.string(),
      createdAt: z.string(),
    }),
  ),
})
