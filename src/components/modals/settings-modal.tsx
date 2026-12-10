import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';

import { AppModal } from '@/components/app-modal';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { NotificationsSettings } from '@/types/profile';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
  onShowEditProfile: () => void;
  onShowHistory: () => void;
  notificationsEnabled: NotificationsSettings;
  onToggleNewReleases: () => void;
  onTogglePendingEpisodes: () => void;
}

export function SettingsModal({
  visible,
  onClose,
  onShowEditProfile,
  onShowHistory,
  notificationsEnabled,
  onToggleNewReleases,
  onTogglePendingEpisodes,
}: SettingsModalProps) {
  const theme = useTheme();

  return (
    <AppModal visible={visible} title="Settings" onClose={onClose}>
      <ScrollView style={styles.scrollView}>
        <ThemedView style={styles.section}>
          <ThemedText type="default" style={[styles.sectionTitle, { color: theme.text, fontFamily: Font.bold }]}>
            Mi Perfil
          </ThemedText>
          <TouchableOpacity style={styles.item}>
            <ThemedText type="default">Cambiar de usuario</ThemedText>
          </TouchableOpacity>
          <TouchableOpacity style={styles.item} onPress={onShowEditProfile}>
            <ThemedText type="default">Editar foto o nombre</ThemedText>
          </TouchableOpacity>
          <TouchableOpacity style={styles.item} onPress={onShowHistory}>
            <ThemedText type="default">Ver historial</ThemedText>
          </TouchableOpacity>
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText type="default" style={[styles.sectionTitle, { color: theme.text, fontFamily: Font.bold }]}>
            Notificaciones
          </ThemedText>
          <TouchableOpacity style={styles.item} onPress={onToggleNewReleases}>
            <View style={styles.switchRow}>
              <ThemedText type="default">Activar avisos para nuevos estrenos</ThemedText>
              <View
                style={[
                  styles.switchIndicator,
                  { backgroundColor: notificationsEnabled.newReleases ? '#4CAF50' : '#666' },
                ]}
              />
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.item} onPress={onTogglePendingEpisodes}>
            <View style={styles.switchRow}>
              <ThemedText type="default">Recordatorios de capítulos pendientes</ThemedText>
              <View
                style={[
                  styles.switchIndicator,
                  { backgroundColor: notificationsEnabled.pendingEpisodes ? '#4CAF50' : '#666' },
                ]}
              />
            </View>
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
  item: {
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: Spacing.two,
    marginBottom: Spacing.two,
  },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  switchIndicator: { width: 40, height: 24, borderRadius: 12 },
});
