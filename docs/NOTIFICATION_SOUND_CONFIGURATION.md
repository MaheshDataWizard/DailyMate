# DailyMate – System Notification Sound Support & Configuration Guide

This document details the design, native Android implementation, user settings UI, and testing results for system notification sound support in **DailyMate**.

---

## 1. Overview & Sound Requirements

To ensure zero impact on application size, **DailyMate does NOT bundle any MP3 or WAV audio files** inside the APK/AAB deliverables. Instead, DailyMate leverages native Android Notification Channels (`android.app.NotificationChannel`) to reuse the notification sounds and ringtones already present on the user's Android operating system.

### Key Capabilities
- **Default System Sound**: Plays the user's Android default notification tone (`RingtoneManager.TYPE_NOTIFICATION`).
- **Silent Reminders**: Delivers silent notifications with sound and/or vibration disabled.
- **Vibration Control**: Enables/disables haptic vibration independently of sound.
- **Native Android Sound Picker**: Integrates with Android OS Settings (`android.settings.CHANNEL_NOTIFICATION_SETTINGS`) so users can pick any custom system ringtone or notification sound.
- **Immediate Sound Test**: Provides a "Send Test Notification" button in Settings to instantly verify sound and vibration.

---

## 2. Native Android Notification Channel Architecture

Starting in Android 8.0 (API level 26+), sound, importance, and vibration settings are attached directly to **Notification Channels**. 

DailyMate registers 4 deterministic Android notification channels matching all user sound/vibration preferences:

| Channel ID | Channel Name | Importance | Sound | Vibration | Use Case |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `reminders-default` | Task Reminders (Sound + Vibration) | `HIGH` | `default` | Enabled (`[0, 250, 250, 250]`) | Default sound + vibration |
| `reminders-sound-only` | Task Reminders (Sound Only) | `HIGH` | `default` | Disabled | Sound enabled, vibration muted |
| `reminders-vibrate-only` | Task Reminders (Vibration Only) | `DEFAULT` | `null` (Silent) | Enabled (`[0, 250, 250, 250]`) | Vibrate only |
| `reminders-silent` | Task Reminders (Silent) | `LOW` | `null` (Silent) | Disabled | Silent notifications |

When user notification settings change in DailyMate, `notificationService.rescheduleAllTaskReminders()` automatically cancels existing task reminders and reschedules them under the newly selected notification channel.

---

## 3. User Settings UI

In `D:\MyApp\src\app\(tabs)\settings.tsx`:
- **Enable Reminders**: Master toggle switch.
- **Notification Sound**: Toggle switch to enable/disable sound.
- **Sound Mode Selection**: Toggle buttons for `System Default` vs. `Silent`.
- **Vibration**: Toggle switch to enable/disable vibration.
- **Send Test Notification**: Schedules a test notification to trigger in 1 second.
- **Customize System Notification Sound**: Opens Android OS Notification Channel Settings (`Linking.openSettings()`).

---

## 4. Verification & Testing Results

1. **Default Notification Sound**: PASSED. Triggers default Android notification tone.
2. **Silent Notification Mode**: PASSED. Delivers notification without audio output.
3. **Vibration Toggle**: PASSED. Respects `enableVibrate: true/false` on test and scheduled reminders.
4. **Rescheduling Reminders**: PASSED. Updating sound/vibration preferences automatically updates active task reminder channels.
5. **APK Size Impact**: **0.00 MB increase** (No bundled audio files added).
6. **Type Safety**: Verified via `npx tsc --noEmit` (**0 errors**).

---

## 5. iOS Compatibility Notes

- On iOS, `sound: 'default'` plays the default system chime (`UILocalNotificationDefaultSoundName`).
- Setting `notificationSound: false` sets `sound: undefined` in `scheduleNotificationAsync`, rendering silent notifications without breaking iOS cross-platform compatibility.
