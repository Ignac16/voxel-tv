import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppModal } from '@/components/app-modal';
import { CustomVideoPlayer } from '@/components/CustomVideoPlayer';
import type { Channel } from '@/utils/loadChannels';

interface PlayerModalProps {
  channel: Channel | null;
  onClose: () => void;
}

export function PlayerModal({ channel, onClose }: PlayerModalProps) {
  const streamUrl = channel?.STREAM?.trim();

  return (
    <AppModal visible={!!channel} title={channel?.NOMBRE || 'Channel'} onClose={onClose}>
      <View style={styles.container}>
        {streamUrl ? (
          <CustomVideoPlayer
            sourceUrl={streamUrl}
            useNativeControls={true}
            autoPlay={true}
            onLoad={() => console.log('Channel loaded:', channel?.NOMBRE)}
            onError={(error) => console.error('Channel error:', error)}
          />
        ) : null}
      </View>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
});
