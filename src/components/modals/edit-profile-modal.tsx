import { Image } from 'expo-image';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { AppModal } from '@/components/app-modal';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { PROFILE_IMAGES } from '@/constants/profiles';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Profile } from '@/types/profile';

interface EditProfileModalProps {
  visible: boolean;
  onClose: () => void;
  profile: Profile | null;
  onUpdateImage: (profileId: string, imageIndex: number) => void;
}

export function EditProfileModal({ visible, onClose, profile, onUpdateImage }: EditProfileModalProps) {
  const theme = useTheme();
  const [failedImages, setFailedImages] = useState<Set<number>>(new Set());

  return (
    <AppModal visible={visible} title="Editar Perfil" onClose={onClose}>
      <ScrollView style={styles.scrollView}>
        <ThemedView style={styles.section}>
          <ThemedText type="default" style={[styles.sectionTitle, { color: theme.text, fontFamily: Font.bold }]}>
            Foto de perfil
          </ThemedText>
          <View style={styles.grid}>
            {PROFILE_IMAGES.map((image, index) => {
              const isSelected = profile?.imageIndex === index;
              return (
                <TouchableOpacity
                  key={index}
                  style={[styles.imageContainer, isSelected && styles.imageSelected]}
                  onPress={() => {
                    if (profile) onUpdateImage(profile.id, index);
                  }}
                >
                  {!failedImages.has(index) ? (
                    <Image
                      source={image}
                      style={styles.image}
                      contentFit="cover"
                      onError={() => {
                        console.error('Failed to load image at index:', index);
                        setFailedImages((prev) => new Set(prev).add(index));
                      }}
                    />
                  ) : (
                    <View style={[styles.image, styles.failedPlaceholder]}>
                      <Text style={styles.failedText}>Error</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText type="default" style={[styles.sectionTitle, { color: theme.text, fontFamily: Font.bold }]}>
            Nombre
          </ThemedText>
          <TouchableOpacity style={styles.item}>
            <ThemedText type="default">Editar nombre</ThemedText>
          </TouchableOpacity>
        </ThemedView>
      </ScrollView>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  scrollView: { flex: 1, padding: Spacing.four },
  section: {
    paddingVertical: Spacing.four,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: Spacing.three, color: '#fff', fontFamily: Font.bold },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
    marginTop: Spacing.three,
    justifyContent: 'space-between',
  },
  imageContainer: {
    width: '48%',
    aspectRatio: 1,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  imageSelected: { borderColor: '#302D4F', borderWidth: 6 },
  image: { width: '100%', height: '100%' },
  failedPlaceholder: { backgroundColor: '#333', justifyContent: 'center', alignItems: 'center' },
  failedText: { color: '#fff', fontSize: 12, fontFamily: Font.regular },
  item: {
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: Spacing.two,
    marginBottom: Spacing.two,
  },
});
