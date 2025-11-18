import React from 'react';
import { TouchableOpacity, Platform, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/contexts/ThemeContext';

const styles = StyleSheet.create({
  themeButton: {
    width: 44,
    height: 44,
    borderRadius: 12, // Reduced from 22 (was circular, now rounded square)
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
});

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  const handleToggle = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    toggleTheme();
  };

  return (
    <TouchableOpacity
      onPress={handleToggle}
      style={{
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: theme.cardBackground,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.border,
      }}
    >
      <Ionicons
        name={theme.name === 'dark' ? 'sunny' : 'moon'}
        size={20}
        color={theme.text}
      />
    </TouchableOpacity>
  );
}