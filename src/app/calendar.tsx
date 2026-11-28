import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Calendar as RNCalendar, DateData } from 'react-native-calendars';
import { useTasks } from '@/hooks/useTasks';
import { useCategories } from '@/hooks/useCategories';
import { useTheme } from '@/hooks/use-theme';
import { TaskCard } from '@/components/TaskCard';
import { EmptyState } from '@/components/EmptyState';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import Ionicons from '@expo/vector-icons/build/Ionicons';
import { format, parseISO } from 'date-fns';

export default function CalendarScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { tasks, loading, refreshTasks, toggleTaskCompletion } = useTasks();
  const { categories } = useCategories();

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  useFocusEffect(
    useCallback(() => {
      refreshTasks();
    }, [refreshTasks])
  );

  const categoryMap = useMemo(() => {
    const map = new Map();
    categories.forEach((cat) => map.set(cat.id, cat));
    return map;
  }, [categories]);

  // Generate markedDates object for react-native-calendars
  const markedDates = useMemo(() => {
    const marks: Record<string, any> = {};

    tasks.forEach((task) => {
      const dateKey = task.dueDate;
      if (!marks[dateKey]) {
        marks[dateKey] = { dots: [] };
      }

      const dotColor = task.isCompleted ? theme.success : theme.primary;
      const key = task.isCompleted ? 'completed' : 'pending';

      if (!marks[dateKey].dots.some((d: any) => d.key === key)) {
        marks[dateKey].dots.push({ key, color: dotColor });
      }
    });

    // Apply selection highlight
    marks[selectedDate] = {
      ...(marks[selectedDate] || {}),
      selected: true,
      selectedColor: theme.primary,
    };

    return marks;
  }, [tasks, selectedDate, theme]);

  // Filter tasks for selected date
  const selectedDateTasks = useMemo(() => {
    return tasks.filter((t) => t.dueDate === selectedDate);
  }, [tasks, selectedDate]);

  const formattedSelectedDate = useMemo(() => {
    try {
      return format(parseISO(selectedDate), 'EEEE, MMMM d, yyyy');
    } catch {
      return selectedDate;
    }
  }, [selectedDate]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* CALENDAR VIEW */}
      <View style={[styles.calendarContainer, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        <RNCalendar
          current={selectedDate}
          onDayPress={(day: DateData) => setSelectedDate(day.dateString)}
          markingType="multi-dot"
          markedDates={markedDates}
          theme={{
            calendarBackground: theme.card,
            textSectionTitleColor: theme.textSecondary,
            selectedDayBackgroundColor: theme.primary,
            selectedDayTextColor: '#FFFFFF',
            todayTextColor: theme.primary,
            dayTextColor: theme.text,
            textDisabledColor: theme.textSecondary + '60',
            dotColor: theme.primary,
            selectedDotColor: '#FFFFFF',
            arrowColor: theme.primary,
            monthTextColor: theme.text,
            textDayFontWeight: '500',
            textMonthFontWeight: '700',
            textDayHeaderFontWeight: '600',
            textDayFontSize: 14,
            textMonthFontSize: 16,
            textDayHeaderFontSize: 12,
          }}
        />
      </View>

      {/* SELECTED DATE HEADER */}
      <View style={styles.sectionHeader}>
        <View>
          <Text style={[styles.dateTitle, { color: theme.text }]}>{formattedSelectedDate}</Text>
          <Text style={[styles.taskCountText, { color: theme.textSecondary }]}>
            {selectedDateTasks.length} {selectedDateTasks.length === 1 ? 'task' : 'tasks'}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.addTaskBtn, { backgroundColor: theme.primary }]}
          onPress={() => router.push('/add-task')}
          activeOpacity={0.8}>
          <Ionicons name="add" size={18} color="#FFFFFF" />
          <Text style={styles.addTaskBtnText}>Task</Text>
        </TouchableOpacity>
      </View>

      {/* TASKS LIST */}
      {loading && selectedDateTasks.length === 0 ? (
        <LoadingIndicator message="Loading tasks..." />
      ) : selectedDateTasks.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          title="No Tasks Scheduled"
          message="No tasks for this date. Click the button above to add one!"
        />
      ) : (
        <FlatList
          data={selectedDateTasks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={refreshTasks}
              tintColor={theme.primary}
            />
          }
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              category={categoryMap.get(item.categoryId)}
              onToggleComplete={toggleTaskCompletion}
              onPress={(t) => router.push({ pathname: '/edit-task', params: { id: t.id } })}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  calendarContainer: {
    margin: 12,
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  dateTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  taskCountText: {
    fontSize: 12,
    marginTop: 2,
  },
  addTaskBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  addTaskBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
});
