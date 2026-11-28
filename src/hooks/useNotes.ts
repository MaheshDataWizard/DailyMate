import { useState, useCallback, useEffect } from 'react';
import { Note } from '@/types';
import { noteService } from '@/services/noteService';

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  const refreshNotes = useCallback(async () => {
    setLoading(true);
    try {
      const data = await noteService.getNotes();
      setNotes(data);
    } catch (e) {
      console.error('Failed to load notes:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshNotes();
  }, [refreshNotes]);

  const deleteNote = async (noteId: string) => {
    try {
      await noteService.deleteNote(noteId);
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
    } catch (e) {
      console.error('Failed to delete note:', e);
    }
  };

  const filteredNotes = noteService.filterAndSortNotes(
    notes,
    searchQuery,
    selectedCategory,
    sortOrder
  );

  return {
    notes,
    filteredNotes,
    loading,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    sortOrder,
    setSortOrder,
    refreshNotes,
    deleteNote,
  };
}
