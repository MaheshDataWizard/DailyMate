import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { ThemeProvider, useThemeContext } from '@/context/ThemeContext';
import { StatusBar } from 'expo-status-bar';
import { notificationService } from '@/services/notificationService';

SplashScreen.preventAutoHideAsync();

function RootStack() {
  const { activeScheme, colors } = useThemeContext();

  useEffect(() => {
    async function initAppServices() {
      try {
        await notificationService.setupAndroidChannels();
      } catch (e) {
        console.warn('Notification initialization failed on startup:', e);
      } finally {
        await SplashScreen.hideAsync().catch(() => {});
      }
    }
    initAppServices();
  }, []);

  return (
    <>
      <StatusBar style={activeScheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.card,
          },
          headerTintColor: colors.text,
          headerTitleStyle: {
            fontWeight: '600',
          },
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="add-task"
          options={{
            title: 'Add Task',
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="edit-task"
          options={{
            title: 'Edit Task',
          }}
        />
        <Stack.Screen
          name="add-note"
          options={{
            title: 'Note Editor',
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="calendar"
          options={{
            title: 'Task Calendar',
          }}
        />
        <Stack.Screen
          name="category-management"
          options={{
            title: 'Manage Categories',
          }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootStack />
    </ThemeProvider>
  );
}
