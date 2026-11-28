import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Category } from '@/types';
import Ionicons from '@expo/vector-icons/build/Ionicons';

interface CategoryChipProps {
  category?: Category;
  selected?: boolean;
}

export const CategoryChip: React.FC<CategoryChipProps> = ({ category, selected = false }) => {
  if (!category) return null;

  const color = category.color || '#2563EB';

  return (
    <View
      style={[
        styles.chip,
        {
          backgroundColor: selected ? color : `${color}15`,
          borderColor: selected ? color : `${color}30`,
        },
      ]}>
      <Ionicons
        name={(category.icon as any) || 'folder-outline'}
        size={12}
        color={selected ? '#FFFFFF' : color}
      />
      <Text style={[styles.text, { color: selected ? '#FFFFFF' : color }]}>{category.name}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
  },
});
