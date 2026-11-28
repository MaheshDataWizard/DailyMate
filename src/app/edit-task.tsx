import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useCategories } from '@/hooks/useCategories';
import { useTheme } from '@/hooks/use-theme';
import { taskService } from '@/services/taskService';
import { Task, TaskPriority, RecurrenceType } from '@/types';
import { ConfirmModal } from '@/components/ConfirmModal';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import Ionicons from '@expo/vector-icons/build/Ionicons';
import { format } from 'date-fns';

export default function EditTaskScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const { categories } = useCategories();

  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('work');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [dueTime, setDueTime] = useState('12:00');
  const [enableReminder, setEnableReminder] = useState(false);
  const [reminderTime, setReminderTime] = useState('09:00');
  const [recurrence, setRecurrence] = useState<RecurrenceType>('none');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    async function loadTask() {
      if (!id) return;
      setLoading(true);
      try {
        const tasks = await taskService.getTasks();
        const found = tasks.find((t) => t.id === id);
        if (found) {
          setTask(found);
          setTitle(found.title);
          setDescription(found.description || '');
          setCategoryId(found.categoryId);
          setPriority(found.priority);
          setDueDate(found.dueDate);
          setDueTime(found.dueTime || '12:00');
          setRecurrence(found.recurrence || 'none');

          if (found.reminderDateTime) {
            setEnableReminder(true);
            const rDate = new Date(found.reminderDateTime);
            const hours = String(rDate.getHours()).padStart(2, '0');
            const mins = String(rDate.getMinutes()).padStart(2, '0');
            setReminderTime(`${hours}:${mins}`);
          }
        } else {
          Alert.alert('Error', 'Task not found.');
          router.back();
        }
      } catch (e) {
        console.error('Failed to fetch task:', e);
      } finally {
        setLoading(false);
      }
    }
    loadTask();
  }, [id]);

  const handleUpdateTask = async () => {
    if (!id || !task) return;
    if (!title.trim()) {
      Alert.alert('Validation Error', 'Task title is required.');
      return;
    }

    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      let reminderDateTime: string | undefined | null = null;

      if (enableReminder) {
        const [hours, minutes] = reminderTime.split(':').map(Number);
        const reminderDateObj = new Date(`${dueDate}T00:00:00`);
        reminderDateObj.setHours(hours || 9, minutes || 0, 0, 0);

        if (reminderDateObj.getTime() <= Date.now()) {
          Alert.alert(
            'Invalid Reminder Time',
            'Reminder date/time cannot be in the past.'
          );
          setIsSubmitting(false);
          return;
        }

        reminderDateTime = reminderDateObj.toISOString();
      } else {
        reminderDateTime = undefined;
      }

      await taskService.updateTask(id, {
        title: title.trim(),
        description: description.trim(),
        categoryId,
        priority,
        dueDate,
        dueTime,
        reminderDateTime: reminderDateTime === null ? undefined : reminderDateTime,
        recurrence,
      });

      router.back();
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to update task.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!id) return;
    try {
      await taskService.deleteTask(id);
      setShowDeleteModal(false);
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to delete task.');
    }
  };

  if (loading) {
    return <LoadingIndicator message="Loading task details..." />;
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}>
      {/* TITLE */}
      <Text style={[styles.label, { color: theme.text }]}>Task Title *</Text>
      <TextInput
        placeholder="Enter task title..."
        placeholderTextColor={theme.textSecondary}
        value={title}
        onChangeText={setTitle}
        style={[
          styles.input,
          { backgroundColor: theme.card, borderColor: theme.cardBorder, color: theme.text },
        ]}
      />

      {/* DESCRIPTION */}
      <Text style={[styles.label, { color: theme.text }]}>Description (Optional)</Text>
      <TextInput
        placeholder="Add details..."
        placeholderTextColor={theme.textSecondary}
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={3}
        style={[
          styles.textArea,
          { backgroundColor: theme.card, borderColor: theme.cardBorder, color: theme.text },
        ]}
      />

      {/* CATEGORY */}
      <Text style={[styles.label, { color: theme.text }]}>Category</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        {categories.map((cat) => {
          const isSelected = categoryId === cat.id;
          return (
            <TouchableOpacity
              key={cat.id}
              onPress={() => setCategoryId(cat.id)}
              style={[
                styles.chip,
                {
                  backgroundColor: isSelected ? cat.color : `${cat.color}20`,
                },
              ]}>
              <Ionicons
                name={(cat.icon as any) || 'folder-outline'}
                size={14}
                color={isSelected ? '#FFFFFF' : cat.color}
              />
              <Text style={[styles.chipText, { color: isSelected ? '#FFFFFF' : cat.color }]}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* PRIORITY */}
      <Text style={[styles.label, { color: theme.text }]}>Priority</Text>
      <View style={styles.priorityRow}>
        {(['low', 'medium', 'high'] as TaskPriority[]).map((p) => {
          const isSelected = priority === p;
          return (
            <TouchableOpacity
              key={p}
              onPress={() => setPriority(p)}
              style={[
                styles.priorityOption,
                {
                  backgroundColor: isSelected ? theme.primary : theme.card,
                  borderColor: isSelected ? theme.primary : theme.cardBorder,
                },
              ]}>
              <Text style={[styles.priorityText, { color: isSelected ? '#FFFFFF' : theme.text }]}>
                {p.toUpperCase()}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* DUE DATE */}
      <Text style={[styles.label, { color: theme.text }]}>Due Date (YYYY-MM-DD)</Text>
      <TextInput
        placeholder="YYYY-MM-DD"
        placeholderTextColor={theme.textSecondary}
        value={dueDate}
        onChangeText={setDueDate}
        style={[
          styles.input,
          { backgroundColor: theme.card, borderColor: theme.cardBorder, color: theme.text },
        ]}
      />

      {/* DUE TIME */}
      <Text style={[styles.label, { color: theme.text }]}>Due Time (HH:mm)</Text>
      <TextInput
        placeholder="12:00"
        placeholderTextColor={theme.textSecondary}
        value={dueTime}
        onChangeText={setDueTime}
        style={[
          styles.input,
          { backgroundColor: theme.card, borderColor: theme.cardBorder, color: theme.text },
        ]}
      />

      {/* REMINDER TOGGLE */}
      <View style={[styles.cardRow, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        <View style={styles.rowLeft}>
          <Ionicons name="notifications-outline" size={20} color={theme.primary} />
          <Text style={[styles.cardLabel, { color: theme.text }]}>Reminder Notification</Text>
        </View>
        <Switch
          value={enableReminder}
          onValueChange={setEnableReminder}
          trackColor={{ false: theme.cardBorder, true: theme.primary }}
        />
      </View>

      {enableReminder && (
        <View style={{ gap: 6 }}>
          <Text style={[styles.label, { color: theme.text }]}>Reminder Time (HH:mm)</Text>
          <TextInput
            placeholder="09:00"
            placeholderTextColor={theme.textSecondary}
            value={reminderTime}
            onChangeText={setReminderTime}
            style={[
              styles.input,
              { backgroundColor: theme.card, borderColor: theme.cardBorder, color: theme.text },
            ]}
          />
        </View>
      )}

      {/* RECURRENCE */}
      <Text style={[styles.label, { color: theme.text }]}>Recurrence</Text>
      <View style={styles.priorityRow}>
        {(['none', 'daily', 'weekly', 'monthly'] as RecurrenceType[]).map((r) => {
          const isSelected = recurrence === r;
          return (
            <TouchableOpacity
              key={r}
              onPress={() => setRecurrence(r)}
              style={[
                styles.priorityOption,
                {
                  backgroundColor: isSelected ? theme.primary : theme.card,
                  borderColor: isSelected ? theme.primary : theme.cardBorder,
                },
              ]}>
              <Text style={[styles.priorityText, { color: isSelected ? '#FFFFFF' : theme.text }]}>
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* BUTTONS ROW */}
      <View style={styles.actionRow}>
        <TouchableOpacity
          style={[styles.deleteBtn, { borderColor: theme.danger }]}
          onPress={() => setShowDeleteModal(true)}
          activeOpacity={0.7}>
          <Ionicons name="trash-outline" size={20} color={theme.danger} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.submitBtn,
            { backgroundColor: theme.primary, opacity: isSubmitting ? 0.7 : 1 },
          ]}
          onPress={handleUpdateTask}
          disabled={isSubmitting}
          activeOpacity={0.85}>
          <Text style={styles.submitBtnText}>
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* DELETE CONFIRMATION */}
      <ConfirmModal
        visible={showDeleteModal}
        title="Delete Task"
        message="Are you sure you want to delete this task? Reminders will be canceled."
        confirmLabel="Delete"
        onConfirm={handleDeleteTask}
        onCancel={() => setShowDeleteModal(false)}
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
    gap: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  input: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 15,
  },
  textArea: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 15,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  chipRow: {
    gap: 8,
    paddingVertical: 4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityOption: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '700',
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginVertical: 4,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  deleteBtn: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
