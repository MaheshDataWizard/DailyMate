import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useCategories } from '@/hooks/useCategories';
import { useTheme } from '@/hooks/use-theme';
import { noteService } from '@/services/noteService';
import { Note } from '@/types';
import { ConfirmModal } from '@/components/ConfirmModal';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import Ionicons from '@expo/vector-icons/build/Ionicons';

export default function AddNoteScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const theme = useTheme();
  const { categories } = useCategories();

  const [note, setNote] = useState<Note | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [categoryId, setCategoryId] = useState('personal');
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const isEditing = Boolean(id);

  useEffect(() => {
    async function loadNote() {
      if (!id) return;
      setLoading(true);
      try {
        const notes = await noteService.getNotes();
        const found = notes.find((n) => n.id === id);
        if (found) {
          setNote(found);
          setTitle(found.title);
          setContent(found.content);
          setCategoryId(found.categoryId);
        } else {
          Alert.alert('Error', 'Note not found.');
          router.back();
        }
      } catch (e) {
        console.error('Failed to load note:', e);
      } finally {
        setLoading(false);
      }
    }
    loadNote();
  }, [id]);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Validation Error', 'Note title cannot be empty.');
      return;
    }

    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      if (isEditing && id) {
        await noteService.updateNote(id, {
          title: title.trim(),
          content: content.trim(),
          categoryId,
        });
      } else {
        await noteService.createNote({
          title: title.trim(),
          content: content.trim(),
          categoryId,
        });
      }
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to save note.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    try {
      await noteService.deleteNote(id);
      setShowDeleteModal(false);
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to delete note.');
    }
  };

  if (loading) {
    return <LoadingIndicator message="Loading note..." />;
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}>
      {/* TITLE */}
      <Text style={[styles.label, { color: theme.text }]}>Note Title *</Text>
      <TextInput
        placeholder="Title your note..."
        placeholderTextColor={theme.textSecondary}
        value={title}
        onChangeText={setTitle}
        style={[
          styles.input,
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

      {/* CONTENT */}
      <Text style={[styles.label, { color: theme.text }]}>Note Content</Text>
      <TextInput
        placeholder="Write your note content here..."
        placeholderTextColor={theme.textSecondary}
        value={content}
        onChangeText={setContent}
        multiline
        style={[
          styles.textArea,
          { backgroundColor: theme.card, borderColor: theme.cardBorder, color: theme.text },
        ]}
      />

      {/* ACTION BUTTONS */}
      <View style={styles.actionRow}>
        {isEditing && (
          <TouchableOpacity
            style={[styles.deleteBtn, { borderColor: theme.danger }]}
            onPress={() => setShowDeleteModal(true)}
            activeOpacity={0.7}>
            <Ionicons name="trash-outline" size={20} color={theme.danger} />
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[
            styles.submitBtn,
            { backgroundColor: theme.primary, opacity: isSubmitting ? 0.7 : 1 },
          ]}
          onPress={handleSave}
          disabled={isSubmitting}
          activeOpacity={0.85}>
          <Text style={styles.submitBtnText}>
            {isSubmitting ? 'Saving...' : isEditing ? 'Save Note' : 'Create Note'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* DELETE CONFIRMATION */}
      <ConfirmModal
        visible={showDeleteModal}
        title="Delete Note"
        message="Are you sure you want to delete this note?"
        confirmLabel="Delete"
        onConfirm={handleDelete}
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
    minHeight: 200,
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
