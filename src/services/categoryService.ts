import { Category } from '@/types';
import { storage } from './storage';
import { taskService } from './taskService';
import { noteService } from './noteService';

export const categoryService = {
  async getCategories(): Promise<Category[]> {
    return storage.getCategories();
  },

  async createCategory(params: {
    name: string;
    color: string;
    icon: string;
  }): Promise<Category> {
    if (!params.name || params.name.trim() === '') {
      throw new Error('Category name cannot be empty');
    }

    const categories = await storage.getCategories();
    const newCat: Category = {
      id: 'cat_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      name: params.name.trim(),
      color: params.color,
      icon: params.icon || 'folder-outline',
      isDefault: false,
    };

    categories.push(newCat);
    await storage.saveCategories(categories);
    return newCat;
  },

  async updateCategory(
    id: string,
    updates: Partial<Omit<Category, 'id' | 'isDefault'>>
  ): Promise<Category> {
    const categories = await storage.getCategories();
    const index = categories.findIndex((c) => c.id === id);
    if (index === -1) throw new Error('Category not found');

    const updated = {
      ...categories[index],
      ...updates,
    };

    categories[index] = updated;
    await storage.saveCategories(categories);
    return updated;
  },

  async checkCategoryUsage(categoryId: string): Promise<{ taskCount: number; noteCount: number }> {
    const tasks = await taskService.getTasks();
    const notes = await noteService.getNotes();

    const taskCount = tasks.filter((t) => t.categoryId === categoryId).length;
    const noteCount = notes.filter((n) => n.categoryId === categoryId).length;

    return { taskCount, noteCount };
  },

  async deleteCategory(categoryId: string, targetReassignCategoryId: string = 'other'): Promise<void> {
    const categories = await storage.getCategories();
    const category = categories.find((c) => c.id === categoryId);

    if (!category) throw new Error('Category not found');
    if (category.isDefault) throw new Error('Cannot delete default categories');

    // Reassign tasks using this category to targetReassignCategoryId
    const tasks = await storage.getTasks();
    const updatedTasks = tasks.map((t) =>
      t.categoryId === categoryId ? { ...t, categoryId: targetReassignCategoryId } : t
    );
    await storage.saveTasks(updatedTasks);

    // Reassign notes using this category to targetReassignCategoryId
    const notes = await storage.getNotes();
    const updatedNotes = notes.map((n) =>
      n.categoryId === categoryId ? { ...n, categoryId: targetReassignCategoryId } : n
    );
    await storage.saveNotes(updatedNotes);

    // Delete category
    const remaining = categories.filter((c) => c.id !== categoryId);
    await storage.saveCategories(remaining);
  },
};
