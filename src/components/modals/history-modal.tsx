import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity } from 'react-native';

import { AppModal } from '@/components/app-modal';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import type { PlaybackHistoryItem } from '@/types/profile';

interface HistoryModalProps {
  visible: boolean;
  onClose: () => void;
  history: PlaybackHistoryItem[];
  onClearHistory: () => void;
  onPlayChannel: (name: string) => void;
}

function formatTime(timestamp: number) {
  const date = new Date(timestamp);
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function HistoryModal({ visible, onClose, history, onClearHistory, onPlayChannel }: HistoryModalProps) {
  return (
    <AppModal visible={visible} title="Historial" onClose={onClose}>
      <ScrollView style={styles.scrollView}>
        {history.length === 0 ? (
          <ThemedText type="default" style={styles.emptyState}>
            No hay historial de reproducción aún
          </ThemedText>
        ) : (
          <>
            {history.map((item, index) => (
              <TouchableOpacity
                key={`${item.channelName}-${item.timestamp}-${index}`}
                style={styles.item}
                onPress={() => onPlayChannel(item.channelName)}
              >
                <ThemedText type="default" style={styles.itemTitle}>
                  {item.channelNumber ? `${item.channelNumber}. ` : ''}
                  {item.channelName}
                </ThemedText>
                <ThemedText type="small" style={styles.itemTime}>
                  {formatTime(item.timestamp)}
                </ThemedText>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.clearButton} onPress={onClearHistory}>
              <ThemedText type="default" style={styles.clearButtonText}>
                Limpiar historial
              </ThemedText>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  scrollView: { flex: 1, padding: Spacing.four },
  emptyState: { textAlign: 'center', marginTop: Spacing.six, color: '#888', fontSize: 16 },
  item: {
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: Spacing.two,
    marginBottom: Spacing.two,
  },
  itemTitle: { color: '#fff' },
  itemTime: { color: '#888', marginTop: Spacing.half },
  clearButton: {
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    backgroundColor: 'rgba(255, 80, 80, 0.15)',
    borderRadius: Spacing.two,
    marginTop: Spacing.two,
    alignItems: 'center',
  },
  clearButtonText: { color: '#ff6464' },
});
