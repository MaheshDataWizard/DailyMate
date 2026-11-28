import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useThemeContext } from '@/context/ThemeContext';
import { useTheme } from '@/hooks/use-theme';
import { storage } from '@/services/storage';
import { notificationService } from '@/services/notificationService';
import { ConfirmModal } from '@/components/ConfirmModal';
import { ThemePreference, TaskPriority, UserSettings, NotificationSoundOption } from '@/types';
import Ionicons from '@expo/vector-icons/build/Ionicons';

export default function SettingsScreen() {
  const router = useRouter();
  const { themeMode, setThemeMode } = useThemeContext();
  const theme = useTheme();

  const [settings, setSettings] = useState<UserSettings>({
    theme: 'system',
    notificationsEnabled: true,
    notificationSound: true,
    notificationSoundOption: 'default',
    notificationVibration: true,
    defaultPriority: 'medium',
  });

  const [modalConfig, setModalConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    action: () => Promise<void>;
  }>({
    visible: false,
    title: '',
    message: '',
    action: async () => {},
  });

  useEffect(() => {
    async function load() {
      const s = await storage.getSettings();
      setSettings(s);
    }
    load();
  }, []);

  const handlePriorityChange = async (priority: TaskPriority) => {
    const updated = { ...settings, defaultPriority: priority };
    setSettings(updated);
    await storage.saveSettings(updated);
  };

  const handleToggleNotifications = async (val: boolean) => {
    if (val) {
      const granted = await notificationService.requestPermissions();
      if (!granted) {
        Alert.alert(
          'Permission Required',
          'Please enable notifications in your device settings to receive task reminders.'
        );
        return;
      }
    }
    const updated = { ...settings, notificationsEnabled: val };
    setSettings(updated);
    await storage.saveSettings(updated);
    await notificationService.rescheduleAllTaskReminders(updated);
  };

  const handleToggleSound = async (val: boolean) => {
    const updated: UserSettings = {
      ...settings,
      notificationSound: val,
      notificationSoundOption: val ? 'default' : 'silent',
    };
    setSettings(updated);
    await storage.saveSettings(updated);
    await notificationService.rescheduleAllTaskReminders(updated);
  };

  const handleSoundOptionChange = async (option: NotificationSoundOption) => {
    const updated: UserSettings = {
      ...settings,
      notificationSoundOption: option,
      notificationSound: option !== 'silent',
    };
    setSettings(updated);
    await storage.saveSettings(updated);
    await notificationService.rescheduleAllTaskReminders(updated);
  };

  const handleToggleVibration = async (val: boolean) => {
    const updated: UserSettings = { ...settings, notificationVibration: val };
    setSettings(updated);
    await storage.saveSettings(updated);
    await notificationService.rescheduleAllTaskReminders(updated);
  };

  const handleSendTestNotification = async () => {
    if (!settings.notificationsEnabled) {
      Alert.alert('Notifications Disabled', 'Please enable reminders first to test notification sound.');
      return;
    }
    const success = await notificationService.sendTestNotification(settings);
    if (success) {
      Alert.alert(
        '🔔 Test Scheduled',
        'A test notification will trigger in 1 second. Ensure your device volume is up!'
      );
    } else {
      Alert.alert('Error', 'Could not schedule test notification. Please check notification permissions.');
    }
  };

  const handleOpenSystemSoundSettings = async () => {
    await notificationService.openSystemNotificationSettings();
  };

  const confirmClearTasks = () => {
    setModalConfig({
      visible: true,
      title: 'Clear All Tasks',
      message: 'Are you sure you want to delete all tasks? Scheduled reminders will also be canceled.',
      action: async () => {
        await storage.clearTasks();
        Alert.alert('Success', 'All tasks have been cleared.');
      },
    });
  };

  const confirmClearNotes = () => {
    setModalConfig({
      visible: true,
      title: 'Clear All Notes',
      message: 'Are you sure you want to delete all notes?',
      action: async () => {
        await storage.clearNotes();
        Alert.alert('Success', 'All notes have been cleared.');
      },
    });
  };

  const confirmClearAllData = () => {
    setModalConfig({
      visible: true,
      title: 'Reset Application Data',
      message: 'Are you sure you want to clear all tasks, notes, categories, and reset settings to default?',
      action: async () => {
        await storage.clearAllData();
        await setThemeMode('system');
        Alert.alert('Success', 'All application data has been reset.');
      },
    });
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}>
      {/* APPEARANCE */}
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>APPEARANCE</Text>
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        <Text style={[styles.cardHeading, { color: theme.text }]}>Theme Mode</Text>

        <View style={styles.themeOptionsRow}>
          {(['light', 'dark', 'system'] as ThemePreference[]).map((mode) => {
            const isSelected = themeMode === mode;
            return (
              <TouchableOpacity
                key={mode}
                onPress={() => setThemeMode(mode)}
                style={[
                  styles.themeOptionBtn,
                  {
                    backgroundColor: isSelected ? theme.primary : theme.backgroundElement,
                  },
                ]}>
                <Ionicons
                  name={mode === 'light' ? 'sunny-outline' : mode === 'dark' ? 'moon-outline' : 'settings-outline'}
                  size={16}
                  color={isSelected ? '#FFFFFF' : theme.text}
                />
                <Text style={[styles.themeOptionText, { color: isSelected ? '#FFFFFF' : theme.text }]}>
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* NOTIFICATIONS & SOUND */}
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>NOTIFICATIONS & SOUND</Text>
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        {/* Enable Reminders Switch */}
        <View style={styles.rowBetween}>
          <View style={styles.rowLeft}>
            <Ionicons name="notifications-outline" size={20} color={theme.primary} />
            <Text style={[styles.label, { color: theme.text }]}>Enable Reminders</Text>
          </View>
          <Switch
            value={settings.notificationsEnabled}
            onValueChange={handleToggleNotifications}
            trackColor={{ false: theme.cardBorder, true: theme.primary }}
          />
        </View>

        {settings.notificationsEnabled && (
          <>
            <View style={[styles.divider, { backgroundColor: theme.cardBorder }]} />

            {/* Notification Sound Enabled Switch */}
            <View style={styles.rowBetween}>
              <View style={styles.rowLeft}>
                <Ionicons name="volume-high-outline" size={20} color={theme.primary} />
                <Text style={[styles.label, { color: theme.text }]}>Notification Sound</Text>
              </View>
              <Switch
                value={settings.notificationSound}
                onValueChange={handleToggleSound}
                trackColor={{ false: theme.cardBorder, true: theme.primary }}
              />
            </View>

            {/* Sound Mode Selection */}
            {settings.notificationSound && (
              <View style={styles.soundOptionsContainer}>
                <Text style={[styles.subLabel, { color: theme.textSecondary }]}>Selected Sound Mode:</Text>
                <View style={styles.optionsRow}>
                  {[
                    { label: 'System Default', value: 'default', icon: 'musical-notes-outline' },
                    { label: 'Silent', value: 'silent', icon: 'volume-mute-outline' },
                  ].map((opt) => {
                    const isSelected = settings.notificationSoundOption === opt.value;
                    return (
                      <TouchableOpacity
                        key={opt.value}
                        onPress={() => handleSoundOptionChange(opt.value as NotificationSoundOption)}
                        style={[
                          styles.optionBtn,
                          {
                            backgroundColor: isSelected ? theme.primary : theme.backgroundElement,
                          },
                        ]}>
                        <Ionicons
                          name={opt.icon as any}
                          size={14}
                          color={isSelected ? '#FFFFFF' : theme.text}
                        />
                        <Text style={[styles.optionBtnText, { color: isSelected ? '#FFFFFF' : theme.text }]}>
                          {opt.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            <View style={[styles.divider, { backgroundColor: theme.cardBorder }]} />

            {/* Vibration Switch */}
            <View style={styles.rowBetween}>
              <View style={styles.rowLeft}>
                <Ionicons name="hardware-chip-outline" size={20} color={theme.primary} />
                <Text style={[styles.label, { color: theme.text }]}>Vibration</Text>
              </View>
              <Switch
                value={settings.notificationVibration}
                onValueChange={handleToggleVibration}
                trackColor={{ false: theme.cardBorder, true: theme.primary }}
              />
            </View>

            <View style={[styles.divider, { backgroundColor: theme.cardBorder }]} />

            {/* Action Buttons: Test Notification & System Sound Settings */}
            <TouchableOpacity style={styles.actionRowBtn} onPress={handleSendTestNotification}>
              <Ionicons name="play-outline" size={18} color={theme.primary} />
              <Text style={[styles.actionRowBtnText, { color: theme.primary }]}>Send Test Notification</Text>
            </TouchableOpacity>

            {Platform.OS === 'android' && (
              <>
                <View style={[styles.divider, { backgroundColor: theme.cardBorder }]} />
                <TouchableOpacity style={styles.actionRowBtn} onPress={handleOpenSystemSoundSettings}>
                  <Ionicons name="settings-outline" size={18} color={theme.textSecondary} />
                  <Text style={[styles.actionRowBtnText, { color: theme.textSecondary }]}>
                    Customize System Notification Sound (Android Settings)
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </>
        )}
      </View>

      {/* TASK PREFERENCES */}
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>TASK DEFAULTS</Text>
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        <Text style={[styles.cardHeading, { color: theme.text }]}>Default Priority</Text>
        <View style={styles.priorityRow}>
          {(['low', 'medium', 'high'] as TaskPriority[]).map((p) => {
            const isSelected = settings.defaultPriority === p;
            return (
              <TouchableOpacity
                key={p}
                onPress={() => handlePriorityChange(p)}
                style={[
                  styles.priorityBtn,
                  {
                    backgroundColor: isSelected ? theme.primary : theme.backgroundElement,
                  },
                ]}>
                <Text style={[styles.priorityText, { color: isSelected ? '#FFFFFF' : theme.text }]}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* CATEGORIES MANAGEMENT */}
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>ORGANIZATION</Text>
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        <TouchableOpacity
          style={styles.rowBetween}
          onPress={() => router.push('/category-management')}>
          <View style={styles.rowLeft}>
            <Ionicons name="folder-open-outline" size={20} color={theme.primary} />
            <Text style={[styles.label, { color: theme.text }]}>Manage Categories</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* DANGER ZONE */}
      <Text style={[styles.sectionTitle, { color: theme.danger }]}>DANGER ZONE</Text>
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        <TouchableOpacity style={styles.dangerRow} onPress={confirmClearTasks}>
          <Ionicons name="trash-outline" size={18} color={theme.danger} />
          <Text style={[styles.dangerText, { color: theme.danger }]}>Clear All Tasks</Text>
        </TouchableOpacity>

        <View style={[styles.divider, { backgroundColor: theme.cardBorder }]} />

        <TouchableOpacity style={styles.dangerRow} onPress={confirmClearNotes}>
          <Ionicons name="trash-outline" size={18} color={theme.danger} />
          <Text style={[styles.dangerText, { color: theme.danger }]}>Clear All Notes</Text>
        </TouchableOpacity>

        <View style={[styles.divider, { backgroundColor: theme.cardBorder }]} />

        <TouchableOpacity style={styles.dangerRow} onPress={confirmClearAllData}>
          <Ionicons name="alert-circle-outline" size={18} color={theme.danger} />
          <Text style={[styles.dangerText, { color: theme.danger }]}>Reset Application Data</Text>
        </TouchableOpacity>
      </View>

      {/* ABOUT */}
      <View style={styles.aboutFooter}>
        <Ionicons name="checkmark-done-circle" size={32} color={theme.primary} />
        <Text style={[styles.appName, { color: theme.text }]}>DailyMate</Text>
        <Text style={[styles.appVersion, { color: theme.textSecondary }]}>Version 1.0.0 (Build 1)</Text>
      </View>

      {/* CONFIRMATION MODAL */}
      <ConfirmModal
        visible={modalConfig.visible}
        title={modalConfig.title}
        message={modalConfig.message}
        confirmLabel="Proceed"
        isDanger={true}
        onConfirm={async () => {
          setModalConfig((prev) => ({ ...prev, visible: false }));
          await modalConfig.action();
        }}
        onCancel={() => setModalConfig((prev) => ({ ...prev, visible: false }))}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginTop: 20,
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
  },
  cardHeading: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  label: {
    fontSize: 15,
    fontWeight: '500',
  },
  subLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 8,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  themeOptionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  themeOptionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
  },
  themeOptionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  soundOptionsContainer: {
    marginTop: 10,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  optionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 8,
  },
  optionBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionRowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  actionRowBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 8,
  },
  priorityText: {
    fontSize: 13,
    fontWeight: '600',
  },
  dangerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  dangerText: {
    fontSize: 15,
    fontWeight: '600',
  },
  aboutFooter: {
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 16,
    gap: 4,
  },
  appName: {
    fontSize: 18,
    fontWeight: '700',
  },
  appVersion: {
    fontSize: 12,
  },
});
