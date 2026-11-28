import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task, Note, Category, UserSettings } from '@/types';
import { DEFAULT_CATEGORIES } from '@/constants/categories';

const KEYS = {
  TASKS: '@dailymate/tasks',
  NOTES: '@dailymate/notes',
  CATEGORIES: '@dailymate/categories',
  SETTINGS: '@dailymate/settings',
};

const DEFAULT_SETTINGS: UserSettings = {
  theme: 'system',
  notificationsEnabled: true,
  notificationSound: true,
  notificationSoundOption: 'default',
  notificationVibration: true,
  defaultPriority: 'medium',
};

export const storage = {
  // --- TASKS ---
  async getTasks(): Promise<Task[]> {
    try {
      const json = await AsyncStorage.getItem(KEYS.TASKS);
      if (!json) return [];
      const parsed = JSON.parse(json);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error('Error reading tasks from storage:', e);
      return [];
    }
  },

  async saveTasks(tasks: Task[]): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.TASKS, JSON.stringify(tasks));
    } catch (e) {
      console.error('Error saving tasks to storage:', e);
    }
  },

  // --- NOTES ---
  async getNotes(): Promise<Note[]> {
    try {
      const json = await AsyncStorage.getItem(KEYS.NOTES);
      if (!json) return [];
      const parsed = JSON.parse(json);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error('Error reading notes from storage:', e);
      return [];
    }
  },

  async saveNotes(notes: Note[]): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.NOTES, JSON.stringify(notes));
    } catch (e) {
      console.error('Error saving notes to storage:', e);
    }
  },

  // --- CATEGORIES ---
  async getCategories(): Promise<Category[]> {
    try {
      const json = await AsyncStorage.getItem(KEYS.CATEGORIES);
      if (!json) {
        // Initialize defaults if not present
        await AsyncStorage.setItem(KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
        return DEFAULT_CATEGORIES;
      }
      const parsed = JSON.parse(json);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_CATEGORIES;
    } catch (e) {
      console.error('Error reading categories from storage:', e);
      return DEFAULT_CATEGORIES;
    }
  },

  async saveCategories(categories: Category[]): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.CATEGORIES, JSON.stringify(categories));
    } catch (e) {
      console.error('Error saving categories to storage:', e);
    }
  },

  // --- SETTINGS ---
  async getSettings(): Promise<UserSettings> {
    try {
      const json = await AsyncStorage.getItem(KEYS.SETTINGS);
      if (!json) return DEFAULT_SETTINGS;
      const parsed = JSON.parse(json);
      return { ...DEFAULT_SETTINGS, ...parsed };
    } catch (e) {
      console.error('Error reading settings from storage:', e);
      return DEFAULT_SETTINGS;
    }
  },

  async saveSettings(settings: UserSettings): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.error('Error saving settings to storage:', e);
    }
  },

  // --- CLEAR DATA ---
  async clearTasks(): Promise<void> {
    try {
      await AsyncStorage.removeItem(KEYS.TASKS);
    } catch (e) {
      console.error('Error clearing tasks:', e);
    }
  },

  async clearNotes(): Promise<void> {
    try {
      await AsyncStorage.removeItem(KEYS.NOTES);
    } catch (e) {
      console.error('Error clearing notes:', e);
    }
  },

  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([KEYS.TASKS, KEYS.NOTES, KEYS.CATEGORIES, KEYS.SETTINGS]);
      await AsyncStorage.setItem(KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
      await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    } catch (e) {
      console.error('Error clearing all data:', e);
    }
  },
};
