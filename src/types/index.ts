export type TaskPriority = 'low' | 'medium' | 'high';

export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'monthly';

export type TaskFilter = 'all' | 'today' | 'upcoming' | 'completed' | 'pending' | 'high_priority';

export interface Task {
  id: string;
  title: string;
  description?: string;
  categoryId: string;
  priority: TaskPriority;
  dueDate: string; // Format: YYYY-MM-DD
  dueTime?: string; // Format: HH:mm (24h)
  reminderDateTime?: string; // ISO 8601 string
  notificationId?: string;
  recurrence: RecurrenceType;
  recurrenceParentId?: string;
  isCompleted: boolean;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  categoryId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string; // Ionicons name
  isDefault?: boolean;
}

export type ThemePreference = 'light' | 'dark' | 'system';

export type NotificationSoundOption = 'default' | 'silent' | 'custom';

export interface UserSettings {
  theme: ThemePreference;
  notificationsEnabled: boolean;
  notificationSound: boolean;
  notificationSoundOption: NotificationSoundOption;
  notificationVibration: boolean;
  defaultPriority: TaskPriority;
}
