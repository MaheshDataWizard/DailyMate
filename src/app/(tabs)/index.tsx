import React, { useCallback, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useTasks } from '@/hooks/useTasks';
import { useCategories } from '@/hooks/useCategories';
import { useTheme } from '@/hooks/use-theme';
import { TaskCard } from '@/components/TaskCard';
import { EmptyState } from '@/components/EmptyState';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import Ionicons from '@expo/vector-icons/build/Ionicons';
import { format } from 'date-fns';
import { taskService } from '@/services/taskService';

export default function HomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { tasks, loading, stats, refreshTasks, toggleTaskCompletion } = useTasks();
  const { categories } = useCategories();

  useFocusEffect(
    useCallback(() => {
      refreshTasks();
    }, [refreshTasks])
  );

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning ☀️';
    if (hour < 18) return 'Good Afternoon 🌤️';
    return 'Good Evening 🌙';
  }, []);

  const dateString = useMemo(() => {
    return format(new Date(), 'EEEE, MMMM d, yyyy');
  }, []);

  const todayTasks = useMemo(() => {
    return taskService.filterTasks(tasks, 'today');
  }, [tasks]);

  const upcomingReminders = useMemo(() => {
    return tasks.filter((t) => !t.isCompleted && (t.reminderDateTime || t.priority === 'high')).slice(0, 3);
  }, [tasks]);

  const categoryMap = useMemo(() => {
    const map = new Map();
    categories.forEach((cat) => map.set(cat.id, cat));
    return map;
  }, [categories]);

  const progressPercent = useMemo(() => {
    if (stats.total === 0) return 0;
    return Math.round((stats.completed / stats.total) * 100);
  }, [stats]);

  if (loading && tasks.length === 0) {
    return <LoadingIndicator message="Loading dashboard..." />;
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={refreshTasks} tintColor={theme.primary} />
      }>
      {/* HEADER GREETING */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: theme.text }]}>{greeting}</Text>
          <Text style={[styles.dateText, { color: theme.textSecondary }]}>{dateString}</Text>
        </View>
        <TouchableOpacity
          style={[styles.calendarIconBtn, { backgroundColor: theme.primaryLight }]}
          onPress={() => router.push('/calendar')}
          activeOpacity={0.7}>
          <Ionicons name="calendar-outline" size={22} color={theme.primary} />
        </TouchableOpacity>
      </View>

      {/* QUICK ACTIONS */}
      <View style={styles.quickActionsRow}>
        <TouchableOpacity
          style={[styles.quickActionButton, { backgroundColor: theme.primary }]}
          onPress={() => router.push('/add-task')}
          activeOpacity={0.8}>
          <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
          <Text style={styles.quickActionText}>Add Task</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.quickActionButton, { backgroundColor: theme.card, borderColor: theme.cardBorder, borderWidth: 1 }]}
          onPress={() => router.push('/add-note')}
          activeOpacity={0.8}>
          <Ionicons name="document-text-outline" size={20} color={theme.text} />
          <Text style={[styles.quickActionText, { color: theme.text }]}>Add Note</Text>
        </TouchableOpacity>
      </View>

      {/* PROGRESS WIDGET */}
      <View style={[styles.progressCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        <View style={styles.progressHeader}>
          <View>
            <Text style={[styles.progressTitle, { color: theme.text }]}>Today's Progress</Text>
            <Text style={[styles.progressSubtitle, { color: theme.textSecondary }]}>
              {stats.completed} of {stats.total} tasks completed
            </Text>
          </View>
          <Text style={[styles.progressPercentText, { color: theme.primary }]}>{progressPercent}%</Text>
        </View>

        <View style={[styles.progressBarTrack, { backgroundColor: theme.backgroundElement }]}>
          <View
            style={[
              styles.progressBarFill,
              { backgroundColor: theme.primary, width: `${progressPercent}%` },
            ]}
          />
        </View>
      </View>

      {/* STATS GRID */}
      <View style={styles.statsGrid}>
        <View style={[styles.statBox, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Ionicons name="layers-outline" size={20} color={theme.primary} />
          <Text style={[styles.statValue, { color: theme.text }]}>{stats.total}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Total Tasks</Text>
        </View>

        <View style={[styles.statBox, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Ionicons name="time-outline" size={20} color={theme.warning} />
          <Text style={[styles.statValue, { color: theme.text }]}>{stats.pending}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Pending</Text>
        </View>

        <View style={[styles.statBox, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Ionicons name="checkmark-done-outline" size={20} color={theme.success} />
          <Text style={[styles.statValue, { color: theme.text }]}>{stats.completed}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Completed</Text>
        </View>

        <View style={[styles.statBox, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Ionicons name="flame-outline" size={20} color={theme.danger} />
          <Text style={[styles.statValue, { color: theme.text }]}>{stats.highPriority}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>High Priority</Text>
        </View>
      </View>

      {/* TODAY'S TASKS SECTION */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Today's Tasks</Text>
        <TouchableOpacity onPress={() => router.push('/tasks')}>
          <Text style={[styles.seeAllText, { color: theme.primary }]}>See All</Text>
        </TouchableOpacity>
      </View>

      {todayTasks.length === 0 ? (
        <EmptyState
          icon="calendar-clear-outline"
          title="No Tasks for Today"
          message="Enjoy your free day or add a new task to stay productive!"
          actionLabel="Create Task"
          onAction={() => router.push('/add-task')}
        />
      ) : (
        todayTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            category={categoryMap.get(task.categoryId)}
            onToggleComplete={toggleTaskCompletion}
            onPress={(t) => router.push({ pathname: '/edit-task', params: { id: t.id } })}
          />
        ))
      )}

      {/* UPCOMING / HIGH PRIORITY SECTION */}
      {upcomingReminders.length > 0 && (
        <View style={{ marginTop: 16 }}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Upcoming & High Priority</Text>
          </View>
          {upcomingReminders.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              category={categoryMap.get(task.categoryId)}
              onToggleComplete={toggleTaskCompletion}
              onPress={(t) => router.push({ pathname: '/edit-task', params: { id: t.id } })}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greeting: {
    fontSize: 22,
    fontWeight: '800',
  },
  dateText: {
    fontSize: 13,
    marginTop: 2,
  },
  calendarIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  quickActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 8,
  },
  quickActionText: {
    fontWeight: '700',
    fontSize: 14,
    color: '#FFFFFF',
  },
  progressCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  progressSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  progressPercentText: {
    fontSize: 20,
    fontWeight: '800',
  },
  progressBarTrack: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statBox: {
    width: '48%',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
