import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Task, Category } from '@/types';
import { useTheme } from '@/hooks/use-theme';
import { PriorityBadge } from './PriorityBadge';
import { CategoryChip } from './CategoryChip';
import Ionicons from '@expo/vector-icons/build/Ionicons';
import { format, isToday, parseISO } from 'date-fns';

interface TaskCardProps {
  task: Task;
  category?: Category;
  onToggleComplete: (id: string) => void;
  onPress: (task: Task) => void;
  onDelete?: (id: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  category,
  onToggleComplete,
  onPress,
  onDelete,
}) => {
  const theme = useTheme();

  const formattedDueDate = React.useMemo(() => {
    try {
      const date = parseISO(task.dueDate);
      if (isToday(date)) {
        return task.dueTime ? `Today at ${task.dueTime}` : 'Today';
      }
      return task.dueTime ? `${format(date, 'MMM d')} at ${task.dueTime}` : format(date, 'MMM d, yyyy');
    } catch {
      return task.dueDate;
    }
  }, [task.dueDate, task.dueTime]);

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => onPress(task)}
      style={[
        styles.card,
        {
          backgroundColor: theme.card,
          borderColor: theme.cardBorder,
          opacity: task.isCompleted ? 0.7 : 1,
        },
      ]}>
      <TouchableOpacity
        style={[
          styles.checkbox,
          {
            borderColor: task.isCompleted ? theme.success : theme.textSecondary,
            backgroundColor: task.isCompleted ? theme.success : 'transparent',
          },
        ]}
        onPress={() => onToggleComplete(task.id)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        {task.isCompleted && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
      </TouchableOpacity>

      <View style={styles.contentContainer}>
        <View style={styles.titleRow}>
          <Text
            numberOfLines={1}
            style={[
              styles.title,
              {
                color: theme.text,
                textDecorationLine: task.isCompleted ? 'line-through' : 'none',
              },
            ]}>
            {task.title}
          </Text>
        </View>

        {task.description ? (
          <Text
            numberOfLines={2}
            style={[styles.description, { color: theme.textSecondary }]}>
            {task.description}
          </Text>
        ) : null}

        <View style={styles.footerRow}>
          <View style={styles.badgeGroup}>
            <PriorityBadge priority={task.priority} />
            <CategoryChip category={category} />
            {task.recurrence && task.recurrence !== 'none' && (
              <View style={styles.metaBadge}>
                <Ionicons name="repeat" size={12} color={theme.primary} />
                <Text style={[styles.metaText, { color: theme.primary }]}>
                  {task.recurrence}
                </Text>
              </View>
            )}
            {task.reminderDateTime && (
              <View style={styles.metaBadge}>
                <Ionicons name="notifications-outline" size={12} color={theme.accent} />
              </View>
            )}
          </View>

          <View style={styles.dateGroup}>
            <Ionicons name="calendar-outline" size={12} color={theme.textSecondary} />
            <Text style={[styles.dateText, { color: theme.textSecondary }]}>
              {formattedDueDate}
            </Text>
          </View>
        </View>
      </View>

      {onDelete && (
        <TouchableOpacity
          onPress={() => onDelete(task.id)}
          style={styles.deleteButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="trash-outline" size={18} color={theme.danger} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  contentContainer: {
    flex: 1,
    gap: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    flexWrap: 'wrap',
    gap: 8,
  },
  badgeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: 'rgba(37, 99, 235, 0.1)',
  },
  metaText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  dateGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontSize: 12,
  },
  deleteButton: {
    padding: 2,
  },
});
