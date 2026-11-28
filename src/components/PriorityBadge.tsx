import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TaskPriority } from '@/types';
import { PriorityColors } from '@/constants/theme';
import Ionicons from '@expo/vector-icons/build/Ionicons';

interface PriorityBadgeProps {
  priority: TaskPriority;
  showLabel?: boolean;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, showLabel = true }) => {
  const color = PriorityColors[priority] || PriorityColors.low;
  const label = priority.charAt(0).toUpperCase() + priority.slice(1);

  return (
    <View style={[styles.container, { backgroundColor: `${color}15`, borderColor: `${color}30` }]}>
      <Ionicons
        name={priority === 'high' ? 'alert-circle' : priority === 'medium' ? 'remove-circle' : 'chevron-down-circle'}
        size={12}
        color={color}
      />
      {showLabel && <Text style={[styles.text, { color }]}>{label}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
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
    textTransform: 'capitalize',
  },
});
