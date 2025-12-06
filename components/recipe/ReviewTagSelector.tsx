import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Haptics from 'expo-haptics';

interface ReviewTagSelectorProps {
  selectedTags: string[];
  onTagsChange: (tags: string[]) => void;
}

// Predefined tags theo Use Case
const AVAILABLE_TAGS = [
  'Dễ làm',
  'Ngon',
  'Nguyên liệu khó tìm',
  'Nhanh chóng',
  'Tiết kiệm',
  'Đẹp mắt',
  'Bổ dưỡng',
  'Phù hợp gia đình',
];

export const ReviewTagSelector = ({ selectedTags, onTagsChange }: ReviewTagSelectorProps) => {
  const handleTagToggle = (tag: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    if (selectedTags.includes(tag)) {
      onTagsChange(selectedTags.filter((t) => t !== tag));
    } else {
      // Limit to max 3 tags
      if (selectedTags.length >= 3) {
        return;
      }
      onTagsChange([...selectedTags, tag]);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Tags đánh giá (tùy chọn)</Text>
      <View style={styles.tagsContainer}>
        {AVAILABLE_TAGS.map((tag) => {
          const isSelected = selectedTags.includes(tag);
          return (
            <TouchableOpacity
              key={tag}
              style={[styles.tag, isSelected && styles.tagSelected]}
              onPress={() => handleTagToggle(tag)}
              disabled={!isSelected && selectedTags.length >= 3}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}>
              <Text style={[styles.tagText, isSelected && styles.tagTextSelected]}>{tag}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {selectedTags.length >= 3 && (
        <Text style={styles.hint}>Bạn có thể chọn tối đa 3 tags</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2F4858',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFF9F4',
    borderWidth: 1,
    borderColor: '#FFE0C8',
  },
  tagSelected: {
    backgroundColor: '#FFE4D6',
    borderColor: '#FF7A18',
  },
  tagText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6C7483',
  },
  tagTextSelected: {
    color: '#FF7A18',
  },
  hint: {
    fontSize: 12,
    color: '#6C7483',
    fontStyle: 'italic',
  },
});

