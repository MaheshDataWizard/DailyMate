import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
} from 'react-native';
import { useCategories } from '@/hooks/useCategories';
import { useTheme } from '@/hooks/use-theme';
import { categoryService } from '@/services/categoryService';
import Ionicons from '@expo/vector-icons/build/Ionicons';

const PRESET_COLORS = [
  '#2563EB',
  '#059669',
  '#D97706',
  '#DC2626',
  '#8B5CF6',
  '#EC4899',
  '#06B6D4',
  '#6B7280',
];

const PRESET_ICONS = [
  'briefcase-outline',
  'person-outline',
  'book-outline',
  'cart-outline',
  'fitness-outline',
  'grid-outline',
  'heart-outline',
  'home-outline',
  'star-outline',
  'code-slash-outline',
  'airplane-outline',
  'call-outline',
];

export default function CategoryManagementScreen() {
  const theme = useTheme();
  const { categories, addCategory, deleteCategory } = useCategories();

  // Create Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0]);
  const [selectedIcon, setSelectedIcon] = useState(PRESET_ICONS[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reassignment Modal State
  const [deleteTargetCatId, setDeleteTargetCatId] = useState<string | null>(null);
  const [reassignTargetCatId, setReassignTargetCatId] = useState<string>('other');
  const [usageInfo, setUsageInfo] = useState<{ taskCount: number; noteCount: number } | null>(null);

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert('Validation Error', 'Category name is required.');
      return;
    }

    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      await addCategory({
        name: name.trim(),
        color: selectedColor,
        icon: selectedIcon,
      });
      setName('');
      setShowAddModal(false);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to create category.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const initiateDelete = async (catId: string) => {
    const usage = await categoryService.checkCategoryUsage(catId);
    if (usage.taskCount > 0 || usage.noteCount > 0) {
      setUsageInfo(usage);
      setDeleteTargetCatId(catId);
    } else {
      Alert.alert('Confirm Delete', 'Are you sure you want to delete this category?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteCategory(catId);
          },
        },
      ]);
    }
  };

  const handleConfirmReassignedDelete = async () => {
    if (!deleteTargetCatId) return;
    try {
      await deleteCategory(deleteTargetCatId, reassignTargetCatId);
      setDeleteTargetCatId(null);
      setUsageInfo(null);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to delete category.');
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Categories</Text>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: theme.primary }]}
          onPress={() => setShowAddModal(true)}
          activeOpacity={0.8}>
          <Ionicons name="add" size={18} color="#FFFFFF" />
          <Text style={styles.addBtnText}>New Category</Text>
        </TouchableOpacity>
      </View>

      {/* CATEGORIES LIST */}
      {categories.map((cat) => (
        <View
          key={cat.id}
          style={[styles.catRow, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <View style={styles.catLeft}>
            <View
              style={[
                styles.iconBadge,
                { backgroundColor: `${cat.color}20`, borderColor: `${cat.color}40` },
              ]}>
              <Ionicons name={(cat.icon as any) || 'folder-outline'} size={18} color={cat.color} />
            </View>

            <View>
              <Text style={[styles.catName, { color: theme.text }]}>{cat.name}</Text>
              <Text style={[styles.catBadge, { color: theme.textSecondary }]}>
                {cat.isDefault ? 'System Category' : 'Custom Category'}
              </Text>
            </View>
          </View>

          {!cat.isDefault && (
            <TouchableOpacity onPress={() => initiateDelete(cat.id)} style={styles.deleteIconBtn}>
              <Ionicons name="trash-outline" size={18} color={theme.danger} />
            </TouchableOpacity>
          )}
        </View>
      ))}

      {/* ADD CATEGORY MODAL */}
      <Modal visible={showAddModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Add New Category</Text>

            <Text style={[styles.label, { color: theme.text }]}>Name</Text>
            <TextInput
              placeholder="Category name..."
              placeholderTextColor={theme.textSecondary}
              value={name}
              onChangeText={setName}
              style={[
                styles.input,
                { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder, color: theme.text },
              ]}
            />

            <Text style={[styles.label, { color: theme.text }]}>Color</Text>
            <View style={styles.pickerRow}>
              {PRESET_COLORS.map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setSelectedColor(c)}
                  style={[
                    styles.colorCircle,
                    { backgroundColor: c },
                    selectedColor === c && styles.selectedCircle,
                  ]}
                />
              ))}
            </View>

            <Text style={[styles.label, { color: theme.text }]}>Icon</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.iconScroll}>
              {PRESET_ICONS.map((ic) => (
                <TouchableOpacity
                  key={ic}
                  onPress={() => setSelectedIcon(ic)}
                  style={[
                    styles.iconBox,
                    {
                      backgroundColor: selectedIcon === ic ? theme.primary : theme.backgroundElement,
                    },
                  ]}>
                  <Ionicons
                    name={ic as any}
                    size={20}
                    color={selectedIcon === ic ? '#FFFFFF' : theme.text}
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.modalActionRow}>
              <TouchableOpacity
                style={[styles.modalBtn, { borderColor: theme.cardBorder, borderWidth: 1 }]}
                onPress={() => setShowAddModal(false)}>
                <Text style={[styles.cancelText, { color: theme.text }]}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.primary }]}
                onPress={handleCreate}
                disabled={isSubmitting}>
                <Text style={styles.submitText}>
                  {isSubmitting ? 'Creating...' : 'Create'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* REASSIGNMENT MODAL */}
      <Modal visible={deleteTargetCatId !== null} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            <Text style={[styles.modalTitle, { color: theme.danger }]}>Reassign Category Items</Text>
            <Text style={[styles.reassignInfo, { color: theme.text }]}>
              This category has {usageInfo?.taskCount || 0} active task(s) and {usageInfo?.noteCount || 0} note(s). Please choose a category to reassign them to before deleting:
            </Text>

            <ScrollView style={{ maxHeight: 160 }}>
              {categories
                .filter((c) => c.id !== deleteTargetCatId)
                .map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    onPress={() => setReassignTargetCatId(cat.id)}
                    style={[
                      styles.reassignOption,
                      {
                        backgroundColor: reassignTargetCatId === cat.id ? theme.primaryLight : theme.backgroundElement,
                      },
                    ]}>
                    <Ionicons name={cat.icon as any} size={16} color={cat.color} />
                    <Text style={[styles.reassignOptionText, { color: theme.text }]}>
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                ))}
            </ScrollView>

            <View style={styles.modalActionRow}>
              <TouchableOpacity
                style={[styles.modalBtn, { borderColor: theme.cardBorder, borderWidth: 1 }]}
                onPress={() => setDeleteTargetCatId(null)}>
                <Text style={[styles.cancelText, { color: theme.text }]}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.danger }]}
                onPress={handleConfirmReassignedDelete}>
                <Text style={styles.submitText}>Reassign & Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  catLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catName: {
    fontSize: 15,
    fontWeight: '700',
  },
  catBadge: {
    fontSize: 11,
    marginTop: 2,
  },
  deleteIconBtn: {
    padding: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  pickerRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  colorCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  selectedCircle: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  iconScroll: {
    gap: 8,
    paddingVertical: 4,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 10,
  },
  modalBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  cancelText: {
    fontWeight: '600',
    fontSize: 14,
  },
  submitText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  reassignInfo: {
    fontSize: 13,
    lineHeight: 18,
  },
  reassignOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 8,
    marginBottom: 6,
  },
  reassignOptionText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
