import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';

import { PROFILE_IMAGES } from '@/constants/profiles';
import { Spacing } from '@/constants/theme';
import type { Profile } from '@/types/profile';

interface ProfileAvatarButtonProps {
  profile: Profile | null;
  onPress: () => void;
}

export function ProfileAvatarButton({ profile, onPress }: ProfileAvatarButtonProps) {
  if (!profile) return null;

  return (
    <TouchableOpacity onPress={onPress} style={styles.button} accessibilityLabel={`Perfil: ${profile.name}`}>
      <Image
        source={PROFILE_IMAGES[profile.imageIndex] ?? PROFILE_IMAGES[0]}
        style={styles.thumbnail}
        contentFit="cover"
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    top: Spacing.four,
    left: Spacing.two,
    zIndex: 100,
    width: 48,
    height: 48,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#302D4F',
  },
  thumbnail: { width: '100%', height: '100%' },
});
