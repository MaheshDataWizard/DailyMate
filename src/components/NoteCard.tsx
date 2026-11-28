import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Note, Category } from '@/types';
import { useTheme } from '@/hooks/use-theme';
import { CategoryChip } from './CategoryChip';
import { format, parseISO } from 'date-fns';
import Ionicons from '@expo/vector-icons/build/Ionicons';

interface NoteCardProps {
  note: Note;
  category?: Category;
  onPress: (note: Note) => void;
  onDelete?: (id: string) => void;
}

export const NoteCard: React.FC<NoteCardProps> = ({ note, category, onPress, onDelete }) => {
  const theme = useTheme();

  const formattedDate = React.useMemo(() => {
    try {
      return format(parseISO(note.updatedAt), 'MMM d, yyyy');
    } catch {
      return note.updatedAt;
    }
  }, [note.updatedAt]);

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => onPress(note)}
      style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
      <View style={styles.headerRow}>
        <Text numberOfLines={1} style={[styles.title, { color: theme.text }]}>
          {note.title}
        </Text>
        {onDelete && (
          <TouchableOpacity
            onPress={() => onDelete(note.id)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="trash-outline" size={16} color={theme.danger} />
          </TouchableOpacity>
        )}
      </View>

      <Text numberOfLines={3} style={[styles.content, { color: theme.textSecondary }]}>
        {note.content}
      </Text>

      <View style={styles.footerRow}>
        <CategoryChip category={category} />
        <Text style={[styles.dateText, { color: theme.textSecondary }]}>{formattedDate}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  content: {
    fontSize: 13,
    lineHeight: 18,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  dateText: {
    fontSize: 11,
  },
});
