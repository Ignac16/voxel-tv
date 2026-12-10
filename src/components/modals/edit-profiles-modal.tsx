import { Image } from 'expo-image';
import React from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { AppModal } from '@/components/app-modal';
import { PROFILE_IMAGES } from '@/constants/profiles';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Profile } from '@/types/profile';

interface EditProfilesModalProps {
  visible: boolean;
  onClose: () => void;
  profiles: Profile[];
  onUpdateName: (profileId: string, newName: string) => void;
  onDeleteProfile: (profileId: string) => void;
  onSelectForEditing: (profileId: string) => void;
}

export function EditProfilesModal({
  visible,
  onClose,
  profiles,
  onUpdateName,
  onDeleteProfile,
  onSelectForEditing,
}: EditProfilesModalProps) {
  const theme = useTheme();

  return (
    <AppModal visible={visible} title="Editar Perfiles" onClose={onClose}>
      <ScrollView style={styles.scrollView}>
        {profiles.map((profile) => (
          <View key={profile.id} style={styles.item}>
            <TouchableOpacity onPress={() => onSelectForEditing(profile.id)}>
              <Image
                source={PROFILE_IMAGES[profile.imageIndex] ?? PROFILE_IMAGES[0]}
                style={styles.image}
                contentFit="cover"
              />
            </TouchableOpacity>
            <TextInput
              style={[styles.input, { color: theme.text }]}
              value={profile.name}
              onChangeText={(text) => onUpdateName(profile.id, text)}
            />
            <TouchableOpacity style={styles.deleteButton} onPress={() => onDeleteProfile(profile.id)}>
              <Text style={styles.deleteButtonText}>🗑️</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  scrollView: { flex: 1, padding: Spacing.four },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  image: { width: 60, height: 60, borderRadius: 8, marginRight: Spacing.four },
  input: {
    flex: 1,
    fontSize: 16,
    padding: Spacing.two,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    marginRight: Spacing.two,
    fontFamily: Font.regular,
  },
  deleteButton: { padding: Spacing.two },
  deleteButtonText: { fontSize: 24 },
});
