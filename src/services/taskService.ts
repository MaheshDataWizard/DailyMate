import { Task, TaskFilter, TaskPriority, RecurrenceType } from '@/types';
import { storage } from './storage';
import { notificationService } from './notificationService';
import { recurrenceService } from './recurrenceService';
import { format, isToday, isAfter, startOfDay, parseISO } from 'date-fns';

export const taskService = {
  async getTasks(): Promise<Task[]> {
    return storage.getTasks();
  },

  async createTask(params: {
    title: string;
    description?: string;
    categoryId: string;
    priority: TaskPriority;
    dueDate: string; // YYYY-MM-DD
    dueTime?: string; // HH:mm
    reminderDateTime?: string; // ISO String
    recurrence: RecurrenceType;
  }): Promise<Task> {
    if (!params.title || params.title.trim() === '') {
      throw new Error('Task title cannot be empty.');
    }

    const tasks = await storage.getTasks();
    const nowIso = new Date().toISOString();
    const taskId = 'task_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);

    let notificationId: string | undefined = undefined;

    if (params.reminderDateTime) {
      const reminderDate = new Date(params.reminderDateTime);
      if (reminderDate.getTime() > Date.now()) {
        notificationId = await notificationService.scheduleTaskReminder(
          params.title,
          params.description || `Due at ${params.dueTime || params.dueDate}`,
          reminderDate,
          taskId
        );
      }
    }

    const newTask: Task = {
      id: taskId,
      title: params.title.trim(),
      description: params.description?.trim(),
      categoryId: params.categoryId,
      priority: params.priority,
      dueDate: params.dueDate,
      dueTime: params.dueTime,
      reminderDateTime: params.reminderDateTime,
      notificationId,
      recurrence: params.recurrence,
      isCompleted: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    tasks.unshift(newTask);
    await storage.saveTasks(tasks);
    return newTask;
  },

  async updateTask(
    taskId: string,
    updates: Partial<Omit<Task, 'id' | 'createdAt'>>
  ): Promise<Task> {
    const tasks = await storage.getTasks();
    const index = tasks.findIndex((t) => t.id === taskId);
    if (index === -1) {
      throw new Error('Task not found');
    }

    const existingTask = tasks[index];

    if (updates.title !== undefined && updates.title.trim() === '') {
      throw new Error('Task title cannot be empty.');
    }

    let updatedNotificationId = existingTask.notificationId;

    // Handle reminder notification update if reminder changed
    if (updates.reminderDateTime !== undefined) {
      if (existingTask.notificationId) {
        await notificationService.cancelReminder(existingTask.notificationId);
        updatedNotificationId = undefined;
      }

      if (updates.reminderDateTime) {
        const reminderDate = new Date(updates.reminderDateTime);
        if (reminderDate.getTime() > Date.now() && !existingTask.isCompleted) {
          const title = updates.title ?? existingTask.title;
          const body = updates.description ?? existingTask.description ?? '';
          updatedNotificationId = await notificationService.scheduleTaskReminder(
            title,
            body,
            reminderDate,
            taskId
          );
        }
      }
    }

    const updatedTask: Task = {
      ...existingTask,
      ...updates,
      notificationId: updatedNotificationId,
      updatedAt: new Date().toISOString(),
    };

    tasks[index] = updatedTask;
    await storage.saveTasks(tasks);
    return updatedTask;
  },

  async toggleTaskCompletion(taskId: string): Promise<{ updatedTask: Task; newRecurringTask?: Task }> {
    const tasks = await storage.getTasks();
    const index = tasks.findIndex((t) => t.id === taskId);
    if (index === -1) throw new Error('Task not found');

    const task = tasks[index];
    const willBeCompleted = !task.isCompleted;

    // If completing, cancel notification
    if (willBeCompleted && task.notificationId) {
      await notificationService.cancelReminder(task.notificationId);
    }

    const updatedTask: Task = {
      ...task,
      isCompleted: willBeCompleted,
      completedAt: willBeCompleted ? new Date().toISOString() : undefined,
      notificationId: willBeCompleted ? undefined : task.notificationId,
      updatedAt: new Date().toISOString(),
    };

    tasks[index] = updatedTask;

    let newRecurringTask: Task | undefined = undefined;

    // If completing a recurring task, generate next occurrence if not already created
    if (willBeCompleted && task.recurrence && task.recurrence !== 'none') {
      const nextInstance = recurrenceService.createNextRecurringInstance(updatedTask);
      if (nextInstance) {
        // Schedule notification for next instance if it has a future reminder
        if (nextInstance.reminderDateTime) {
          const reminderDate = new Date(nextInstance.reminderDateTime);
          if (reminderDate.getTime() > Date.now()) {
            nextInstance.notificationId = await notificationService.scheduleTaskReminder(
              nextInstance.title,
              nextInstance.description || '',
              reminderDate,
              nextInstance.id
            );
          }
        }
        tasks.unshift(nextInstance);
        newRecurringTask = nextInstance;
      }
    }

    await storage.saveTasks(tasks);
    return { updatedTask, newRecurringTask };
  },

  async deleteTask(taskId: string): Promise<void> {
    const tasks = await storage.getTasks();
    const taskToDelete = tasks.find((t) => t.id === taskId);

    if (taskToDelete?.notificationId) {
      await notificationService.cancelReminder(taskToDelete.notificationId);
    }

    const filtered = tasks.filter((t) => t.id !== taskId);
    await storage.saveTasks(filtered);
  },

  filterTasks(
    tasks: Task[],
    filter: TaskFilter,
    categoryId?: string,
    searchQuery?: string
  ): Task[] {
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const todayStart = startOfDay(new Date());

    return tasks.filter((task) => {
      // Search filter
      if (searchQuery && searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchesTitle = task.title.toLowerCase().includes(query);
        const matchesDesc = task.description?.toLowerCase().includes(query) ?? false;
        if (!matchesTitle && !matchesDesc) return false;
      }

      // Category filter
      if (categoryId && categoryId !== 'all' && task.categoryId !== categoryId) {
        return false;
      }

      // Status filter
      switch (filter) {
        case 'today':
          return task.dueDate === todayStr;
        case 'upcoming': {
          if (task.isCompleted) return false;
          try {
            const taskDate = parseISO(task.dueDate);
            return isAfter(taskDate, todayStart) && task.dueDate !== todayStr;
          } catch {
            return false;
          }
        }
        case 'completed':
          return task.isCompleted;
        case 'pending':
          return !task.isCompleted;
        case 'high_priority':
          return task.priority === 'high';
        case 'all':
        default:
          return true;
      }
    });
  },

  sortTasks(tasks: Task[], sortBy: 'dueDate' | 'priority' | 'createdAt' = 'dueDate'): Task[] {
    const priorityWeight: Record<TaskPriority, number> = {
      high: 3,
      medium: 2,
      low: 1,
    };

    return [...tasks].sort((a, b) => {
      if (sortBy === 'priority') {
        const diff = priorityWeight[b.priority] - priorityWeight[a.priority];
        if (diff !== 0) return diff;
      }

      if (sortBy === 'dueDate') {
        const dateA = `${a.dueDate} ${a.dueTime || '23:59'}`;
        const dateB = `${b.dueDate} ${b.dueTime || '23:59'}`;
        return dateA.localeCompare(dateB);
      }

      return b.createdAt.localeCompare(a.createdAt);
    });
  },
};
