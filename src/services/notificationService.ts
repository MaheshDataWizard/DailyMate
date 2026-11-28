import * as Notifications from 'expo-notifications';
import { Platform, Linking } from 'react-native';
import { UserSettings, Task } from '@/types';
import { storage } from '@/services/storage';

// Safely configure foreground notification behavior
try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
} catch (e) {
  console.warn('Failed to set notification handler:', e);
}

let isChannelsInitialized = false;

export const notificationService = {
  /**
   * Returns the appropriate channel ID based on user sound and vibration settings.
   */
  getChannelIdForSettings(settings?: UserSettings): string {
    if (!settings || !settings.notificationsEnabled) {
      return 'reminders-silent';
    }

    const soundOn = settings.notificationSound && settings.notificationSoundOption !== 'silent';
    const vibrateOn = settings.notificationVibration;

    if (soundOn && vibrateOn) {
      return 'reminders-default';
    } else if (soundOn && !vibrateOn) {
      return 'reminders-sound-only';
    } else if (!soundOn && vibrateOn) {
      return 'reminders-vibrate-only';
    } else {
      return 'reminders-silent';
    }
  },

  /**
   * Setup all required Android notification channels for sound and vibration variations.
   */
  async setupAndroidChannels(settings?: UserSettings): Promise<string> {
    const targetChannelId = this.getChannelIdForSettings(settings);

    if (Platform.OS !== 'android') {
      return targetChannelId;
    }

    try {
      // Channel 1: Default System Sound + Vibration
      await Notifications.setNotificationChannelAsync('reminders-default', {
        name: 'Task Reminders (Sound + Vibration)',
        importance: Notifications.AndroidImportance.HIGH,
        sound: 'default',
        enableVibrate: true,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#2563EB',
        showBadge: true,
      });

      // Channel 2: Sound Only (No Vibration)
      await Notifications.setNotificationChannelAsync('reminders-sound-only', {
        name: 'Task Reminders (Sound Only)',
        importance: Notifications.AndroidImportance.HIGH,
        sound: 'default',
        enableVibrate: false,
        lightColor: '#2563EB',
        showBadge: true,
      });

      // Channel 3: Vibrate Only (Silent Sound)
      await Notifications.setNotificationChannelAsync('reminders-vibrate-only', {
        name: 'Task Reminders (Vibration Only)',
        importance: Notifications.AndroidImportance.DEFAULT,
        sound: null,
        enableVibrate: true,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#2563EB',
        showBadge: true,
      });

      // Channel 4: Silent (No Sound, No Vibration)
      await Notifications.setNotificationChannelAsync('reminders-silent', {
        name: 'Task Reminders (Silent)',
        importance: Notifications.AndroidImportance.LOW,
        sound: null,
        enableVibrate: false,
        showBadge: false,
      });

      isChannelsInitialized = true;
    } catch (e) {
      console.warn('Failed to set up Android notification channels:', e);
    }

    return targetChannelId;
  },

  /**
   * Request notification permission from user.
   */
  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'web') return false;
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      return finalStatus === 'granted';
    } catch (e) {
      console.warn('Error requesting notification permissions:', e);
      return false;
    }
  },

  /**
   * Schedule a task reminder notification using active sound/vibration preferences.
   */
  async scheduleTaskReminder(
    title: string,
    body: string,
    reminderDate: Date,
    taskId: string,
    overrideSettings?: UserSettings
  ): Promise<string | undefined> {
    if (Platform.OS === 'web') return undefined;

    if (!reminderDate || reminderDate.getTime() <= Date.now()) {
      return undefined;
    }

    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        return undefined;
      }

      const settings = overrideSettings || (await storage.getSettings());
      const channelId = await this.setupAndroidChannels(settings);

      const soundEnabled = settings.notificationSound && settings.notificationSoundOption !== 'silent';

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: `Reminder: ${title}`,
          body: body || 'You have a task due!',
          data: { taskId },
          sound: soundEnabled ? 'default' : undefined,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: reminderDate,
          channelId,
        } as Notifications.DateTriggerInput,
      });

      return notificationId;
    } catch (e) {
      console.warn('Failed to schedule notification:', e);
      return undefined;
    }
  },

  /**
   * Send an immediate test notification to verify sound and vibration.
   */
  async sendTestNotification(settings?: UserSettings): Promise<boolean> {
    if (Platform.OS === 'web') return false;

    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        return false;
      }

      const activeSettings = settings || (await storage.getSettings());
      const channelId = await this.setupAndroidChannels(activeSettings);

      const soundEnabled =
        activeSettings.notificationSound && activeSettings.notificationSoundOption !== 'silent';

      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🔔 DailyMate Notification Sound Test',
          body: `Sound: ${soundEnabled ? 'Enabled (System Default)' : 'Silent'} | Vibration: ${activeSettings.notificationVibration ? 'Enabled' : 'Disabled'}`,
          sound: soundEnabled ? 'default' : undefined,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 1,
          channelId,
        } as Notifications.TimeIntervalTriggerInput,
      });

      return true;
    } catch (e) {
      console.warn('Failed to send test notification:', e);
      return false;
    }
  },

  /**
   * Open native Android notification settings for DailyMate.
   */
  async openSystemNotificationSettings(): Promise<void> {
    try {
      await Linking.openSettings();
    } catch (e) {
      console.warn('Failed to open system settings:', e);
    }
  },

  /**
   * Reschedule all existing future task reminders when sound/vibration preferences change.
   */
  async rescheduleAllTaskReminders(newSettings?: UserSettings): Promise<void> {
    if (Platform.OS === 'web') return;

    try {
      const tasks = await storage.getTasks();
      const settings = newSettings || (await storage.getSettings());
      let updated = false;

      const now = Date.now();

      for (const task of tasks) {
        if (
          !task.isCompleted &&
          task.reminderDateTime &&
          new Date(task.reminderDateTime).getTime() > now
        ) {
          if (task.notificationId) {
            await this.cancelReminder(task.notificationId);
          }

          const newNotifId = await this.scheduleTaskReminder(
            task.title,
            task.description || '',
            new Date(task.reminderDateTime),
            task.id,
            settings
          );

          task.notificationId = newNotifId;
          updated = true;
        }
      }

      if (updated) {
        await storage.saveTasks(tasks);
      }
    } catch (e) {
      console.warn('Failed to reschedule task reminders:', e);
    }
  },

  async cancelReminder(notificationId?: string): Promise<void> {
    if (!notificationId || Platform.OS === 'web') return;
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (e) {
      console.warn(`Failed to cancel notification ${notificationId}:`, e);
    }
  },

  async updateReminder(
    notificationId: string | undefined,
    title: string,
    body: string,
    reminderDate: Date,
    taskId: string
  ): Promise<string | undefined> {
    if (notificationId) {
      await this.cancelReminder(notificationId);
    }
    return this.scheduleTaskReminder(title, body, reminderDate, taskId);
  },
};
