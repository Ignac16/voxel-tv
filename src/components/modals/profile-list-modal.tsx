import { Image } from 'expo-image';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { AppModal } from '@/components/app-modal';
import { ThemedText } from '@/components/themed-text';
import { PROFILE_IMAGES } from '@/constants/profiles';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Profile } from '@/types/profile';

interface ProfileListModalProps {
  visible: boolean;
  onClose: () => void;
  profiles: Profile[];
  selectedProfileId: string | null;
  onSelectProfile: (id: string) => void;
  onCreateProfile: () => void;
  onShowEditProfiles: () => void;
}

export function ProfileListModal({
  visible,
  onClose,
  profiles,
  selectedProfileId,
  onSelectProfile,
  onCreateProfile,
  onShowEditProfiles,
}: ProfileListModalProps) {
  const theme = useTheme();

  return (
    <AppModal visible={visible} title="Perfiles" onClose={onClose}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.listContainer}>
          {profiles.map((profile) => (
            <TouchableOpacity
              key={profile.id}
              style={[styles.listItem, selectedProfileId === profile.id && styles.listItemSelected]}
              onPress={() => {
                onSelectProfile(profile.id);
                onClose();
              }}
            >
              <Image
                source={PROFILE_IMAGES[profile.imageIndex] ?? PROFILE_IMAGES[0]}
                style={styles.listImage}
                contentFit="cover"
              />
              <ThemedText type="default" style={[styles.listText, { color: theme.text }]}>
                {profile.name}
              </ThemedText>
              {selectedProfileId === profile.id && (
                <View style={styles.checkmark}>
                  <Text style={styles.checkmarkText}>✓</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionButton} onPress={onCreateProfile}>
            <Text style={styles.actionButtonText}>+ Crear Perfil</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={onShowEditProfiles}>
            <Text style={styles.actionButtonText}>✏️ Editar Perfiles</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  scrollView: { flex: 1, padding: Spacing.four },
  listContainer: { paddingVertical: Spacing.three },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  listItemSelected: { backgroundColor: 'rgba(48, 45, 79, 0.3)' },
  listImage: { width: 60, height: 60, borderRadius: 8, marginRight: Spacing.four },
  listText: { flex: 1, fontSize: 16, fontFamily: Font.regular },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#302D4F',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkText: { color: '#fff', fontSize: 16, fontWeight: 'bold', fontFamily: Font.bold },
  actionsContainer: { flexDirection: 'row', gap: Spacing.three, paddingHorizontal: Spacing.four, paddingTop: Spacing.four },
  actionButton: {
    flex: 1,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    backgroundColor: '#302D4F',
    borderRadius: Spacing.two,
    alignItems: 'center',
  },
  actionButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold', fontFamily: Font.bold },
});
