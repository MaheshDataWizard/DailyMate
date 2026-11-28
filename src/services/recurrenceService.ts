import { addDays, addWeeks, addMonths, parseISO, format } from 'date-fns';
import { Task, RecurrenceType } from '@/types';

export const recurrenceService = {
  calculateNextDueDate(currentDueDateStr: string, recurrence: RecurrenceType): string {
    if (recurrence === 'none') return currentDueDateStr;

    try {
      const currentDate = parseISO(currentDueDateStr);
      let nextDate: Date;

      switch (recurrence) {
        case 'daily':
          nextDate = addDays(currentDate, 1);
          break;
        case 'weekly':
          nextDate = addWeeks(currentDate, 1);
          break;
        case 'monthly':
          nextDate = addMonths(currentDate, 1);
          break;
        default:
          return currentDueDateStr;
      }

      return format(nextDate, 'yyyy-MM-dd');
    } catch (e) {
      console.error('Error calculating next due date:', e);
      return currentDueDateStr;
    }
  },

  calculateNextReminderDate(
    currentReminderIso?: string,
    recurrence?: RecurrenceType
  ): string | undefined {
    if (!currentReminderIso || !recurrence || recurrence === 'none') return undefined;

    try {
      const currentDate = parseISO(currentReminderIso);
      let nextDate: Date;

      switch (recurrence) {
        case 'daily':
          nextDate = addDays(currentDate, 1);
          break;
        case 'weekly':
          nextDate = addWeeks(currentDate, 1);
          break;
        case 'monthly':
          nextDate = addMonths(currentDate, 1);
          break;
        default:
          return undefined;
      }

      return nextDate.toISOString();
    } catch (e) {
      console.error('Error calculating next reminder date:', e);
      return undefined;
    }
  },

  createNextRecurringInstance(completedTask: Task): Task | null {
    if (!completedTask.recurrence || completedTask.recurrence === 'none') {
      return null;
    }

    const nextDueDate = this.calculateNextDueDate(
      completedTask.dueDate,
      completedTask.recurrence
    );
    const nextReminderDateTime = this.calculateNextReminderDate(
      completedTask.reminderDateTime,
      completedTask.recurrence
    );

    const parentId = completedTask.recurrenceParentId || completedTask.id;
    const nowIso = new Date().toISOString();

    const newInstance: Task = {
      ...completedTask,
      id: 'task_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      dueDate: nextDueDate,
      reminderDateTime: nextReminderDateTime,
      notificationId: undefined, // Will be scheduled separately
      isCompleted: false,
      completedAt: undefined,
      recurrenceParentId: parentId,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    return newInstance;
  },
};
