import { useState, useCallback, useEffect } from 'react';
import { Task, TaskFilter } from '@/types';
import { taskService } from '@/services/taskService';

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const refreshTasks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await taskService.getTasks();
      setTasks(data);
    } catch (e) {
      console.error('Failed to load tasks:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshTasks();
  }, [refreshTasks]);

  const toggleTaskCompletion = async (taskId: string) => {
    try {
      const { updatedTask, newRecurringTask } = await taskService.toggleTaskCompletion(taskId);
      setTasks((prev) => {
        let updatedList = prev.map((t) => (t.id === taskId ? updatedTask : t));
        if (newRecurringTask) {
          updatedList = [newRecurringTask, ...updatedList];
        }
        return updatedList;
      });
    } catch (e) {
      console.error('Failed to toggle task:', e);
    }
  };

  const deleteTask = async (taskId: string) => {
    try {
      await taskService.deleteTask(taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    } catch (e) {
      console.error('Failed to delete task:', e);
    }
  };

  const filteredTasks = taskService.sortTasks(
    taskService.filterTasks(tasks, filter, selectedCategory, searchQuery),
    'dueDate'
  );

  const stats = {
    total: tasks.length,
    completed: tasks.filter((t) => t.isCompleted).length,
    pending: tasks.filter((t) => !t.isCompleted).length,
    today: taskService.filterTasks(tasks, 'today').length,
    highPriority: tasks.filter((t) => t.priority === 'high' && !t.isCompleted).length,
  };

  return {
    tasks,
    filteredTasks,
    loading,
    filter,
    setFilter,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    refreshTasks,
    toggleTaskCompletion,
    deleteTask,
    stats,
  };
}
