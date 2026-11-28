import { useState, useCallback, useEffect } from 'react';
import { Category } from '@/types';
import { categoryService } from '@/services/categoryService';

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshCategories = useCallback(async () => {
    setLoading(true);
    try {
      const data = await categoryService.getCategories();
      setCategories(data);
    } catch (e) {
      console.error('Failed to load categories:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCategories();
  }, [refreshCategories]);

  const addCategory = async (params: { name: string; color: string; icon: string }) => {
    const newCat = await categoryService.createCategory(params);
    await refreshCategories();
    return newCat;
  };

  const deleteCategory = async (id: string, reassignToId: string = 'other') => {
    await categoryService.deleteCategory(id, reassignToId);
    await refreshCategories();
  };

  return {
    categories,
    loading,
    refreshCategories,
    addCategory,
    deleteCategory,
  };
}
