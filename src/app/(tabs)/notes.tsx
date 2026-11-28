import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useNotes } from '@/hooks/useNotes';
import { useCategories } from '@/hooks/useCategories';
import { useTheme } from '@/hooks/use-theme';
import { NoteCard } from '@/components/NoteCard';
import { EmptyState } from '@/components/EmptyState';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import { ConfirmModal } from '@/components/ConfirmModal';
import Ionicons from '@expo/vector-icons/build/Ionicons';

export default function NotesScreen() {
  const router = useRouter();
  const theme = useTheme();
  const {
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
  } = useNotes();

  const { categories } = useCategories();
  const [noteToDelete, setNoteToDelete] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      refreshNotes();
    }, [refreshNotes])
  );

  const categoryMap = useMemo(() => {
    const map = new Map();
    categories.forEach((cat) => map.set(cat.id, cat));
    return map;
  }, [categories]);

  const handleDeleteConfirm = async () => {
    if (noteToDelete) {
      await deleteNote(noteToDelete);
      setNoteToDelete(null);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* SEARCH & SORT HEADER */}
      <View style={styles.headerArea}>
        <View
          style={[
            styles.searchBar,
            { backgroundColor: theme.card, borderColor: theme.cardBorder },
          ]}>
          <Ionicons name="search-outline" size={18} color={theme.textSecondary} />
          <TextInput
            placeholder="Search notes..."
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={[styles.searchInput, { color: theme.text }]}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={theme.textSecondary} />
            </TouchableOpacity>
          ) : null}
        </View>

        <TouchableOpacity
          style={[
            styles.sortBtn,
            { backgroundColor: theme.card, borderColor: theme.cardBorder },
          ]}
          onPress={() => setSortOrder(sortOrder === 'newest' ? 'oldest' : 'newest')}>
          <Ionicons name="swap-vertical-outline" size={18} color={theme.primary} />
          <Text style={[styles.sortBtnText, { color: theme.text }]}>
            {sortOrder === 'newest' ? 'Newest' : 'Oldest'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* CATEGORY FILTER CHIPS */}
      <View style={styles.categoriesWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipScroll}>
          <TouchableOpacity
            onPress={() => setSelectedCategory('all')}
            style={[
              styles.categoryChip,
              {
                backgroundColor: selectedCategory === 'all' ? theme.accent : theme.backgroundElement,
              },
            ]}>
            <Text
              style={[
                styles.categoryChipText,
                { color: selectedCategory === 'all' ? '#FFFFFF' : theme.text },
              ]}>
              All Notes
            </Text>
          </TouchableOpacity>

          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                onPress={() => setSelectedCategory(cat.id)}
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor: isSelected ? cat.color : `${cat.color}20`,
                  },
                ]}>
                <Ionicons
                  name={(cat.icon as any) || 'folder-outline'}
                  size={14}
                  color={isSelected ? '#FFFFFF' : cat.color}
                />
                <Text
                  style={[
                    styles.categoryChipText,
                    { color: isSelected ? '#FFFFFF' : cat.color },
                  ]}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* NOTES LIST */}
      {loading && filteredNotes.length === 0 ? (
        <LoadingIndicator message="Loading notes..." />
      ) : filteredNotes.length === 0 ? (
        <EmptyState
          icon="document-text-outline"
          title="No Notes Found"
          message={
            searchQuery ? `No notes matching "${searchQuery}"` : 'Write down your ideas and thoughts!'
          }
          actionLabel="Create Note"
          onAction={() => router.push('/add-note')}
        />
      ) : (
        <FlatList
          data={filteredNotes}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={refreshNotes}
              tintColor={theme.primary}
            />
          }
          renderItem={({ item }) => (
            <NoteCard
              note={item}
              category={categoryMap.get(item.categoryId)}
              onPress={(n) => router.push({ pathname: '/add-note', params: { id: n.id } })}
              onDelete={(id) => setNoteToDelete(id)}
            />
          )}
        />
      )}

      {/* FAB BUTTON */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.primary }]}
        onPress={() => router.push('/add-note')}
        activeOpacity={0.85}>
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      {/* DELETE CONFIRMATION MODAL */}
      <ConfirmModal
        visible={noteToDelete !== null}
        title="Delete Note"
        message="Are you sure you want to delete this note? This action cannot be undone."
        confirmLabel="Delete"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setNoteToDelete(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerArea: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 10,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    padding: 0,
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  sortBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  categoriesWrapper: {
    paddingBottom: 10,
  },
  chipScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
    paddingBottom: 80,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
});
