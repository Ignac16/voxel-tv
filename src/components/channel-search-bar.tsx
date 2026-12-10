import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface ChannelSearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
}

export function ChannelSearchBar({ value, onChangeText }: ChannelSearchBarProps) {
  const theme = useTheme();

  return (
    <ThemedView type="backgroundElement" style={styles.container}>
      <View style={styles.iconContainer}>
        <Image
          source={require('@/assets/images/glass.png')}
          style={styles.icon}
          contentFit="contain"
        />
      </View>
      <TextInput
        style={[styles.input, { color: theme.text }]}
        value={value}
        onChangeText={onChangeText}
        placeholder="Search channels..."
        placeholderTextColor={theme.textSecondary}
        returnKeyType="search"
        autoCorrect={false}
      />
      {value.length > 0 && (
        <TouchableOpacity onPress={() => onChangeText('')} style={styles.clearButton}>
          <ThemedText style={styles.clearText}>✕</ThemedText>
        </TouchableOpacity>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
    gap: Spacing.two,
    marginBottom: Spacing.three,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: { width: 20, height: 20, tintColor: '#fff' },
  input: { flex: 1, fontSize: 16, padding: 0, fontFamily: Font.regular },
  clearButton: { padding: Spacing.one },
  clearText: { fontSize: 18, fontFamily: Font.regular },
});
