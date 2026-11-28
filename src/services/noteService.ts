import { Note } from '@/types';
import { storage } from './storage';

export const noteService = {
  async getNotes(): Promise<Note[]> {
    return storage.getNotes();
  },

  async createNote(params: {
    title: string;
    content: string;
    categoryId: string;
  }): Promise<Note> {
    if (!params.title || params.title.trim() === '') {
      throw new Error('Note title cannot be empty.');
    }

    const notes = await storage.getNotes();
    const nowIso = new Date().toISOString();

    const newNote: Note = {
      id: 'note_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      title: params.title.trim(),
      content: params.content.trim(),
      categoryId: params.categoryId,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    notes.unshift(newNote);
    await storage.saveNotes(notes);
    return newNote;
  },

  async updateNote(
    noteId: string,
    updates: Partial<Omit<Note, 'id' | 'createdAt'>>
  ): Promise<Note> {
    const notes = await storage.getNotes();
    const index = notes.findIndex((n) => n.id === noteId);
    if (index === -1) {
      throw new Error('Note not found');
    }

    if (updates.title !== undefined && updates.title.trim() === '') {
      throw new Error('Note title cannot be empty.');
    }

    const updatedNote: Note = {
      ...notes[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    notes[index] = updatedNote;
    await storage.saveNotes(notes);
    return updatedNote;
  },

  async deleteNote(noteId: string): Promise<void> {
    const notes = await storage.getNotes();
    const filtered = notes.filter((n) => n.id !== noteId);
    await storage.saveNotes(filtered);
  },

  filterAndSortNotes(
    notes: Note[],
    searchQuery?: string,
    categoryId?: string,
    sortOrder: 'newest' | 'oldest' = 'newest'
  ): Note[] {
    return notes
      .filter((note) => {
        if (searchQuery && searchQuery.trim() !== '') {
          const query = searchQuery.toLowerCase();
          const matchesTitle = note.title.toLowerCase().includes(query);
          const matchesContent = note.content.toLowerCase().includes(query);
          if (!matchesTitle && !matchesContent) return false;
        }

        if (categoryId && categoryId !== 'all' && note.categoryId !== categoryId) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortOrder === 'oldest') {
          return a.createdAt.localeCompare(b.createdAt);
        }
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  },
};
