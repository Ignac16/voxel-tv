import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, ActivityIndicator, Platform } from 'react-native';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

interface WebPlayerProps {
  sourceUrl: string;
  onLoad?: () => void;
  onError?: (error: { message?: string }) => void;
  isLooping?: boolean;
  useNativeControls?: boolean;
  autoPlay?: boolean;
}

export function WebPlayer({
  sourceUrl,
  onLoad,
  onError,
  isLooping = false,
  useNativeControls = true,
  autoPlay = true,
}: WebPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const shakaRef = useRef<any>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isError, setIsError] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState('');

  useEffect(() => {
    if (Platform.OS !== 'web') return;

    let player: any = null;
    let isMounted = true;

    const initPlayer = async () => {
      try {
        // Dynamic import for web only
        const shaka: any = await import('shaka-player/dist/shaka-player.ui.js');
        if (!isMounted) return;

        const video = videoRef.current;
        if (!video) return;

        player = new shaka.Player(video);
        shakaRef.current = player;

        // Configure for DASH
        player.configure({
          streaming: {
            bufferingGoal: 30,
            rebufferingGoal: 15,
          },
        });

        // Load the source
        await player.load(sourceUrl);
        if (!isMounted) return;

        setIsLoading(false);
        onLoad?.();

        if (autoPlay) {
          video.play().catch(() => {});
        }

        player.addEventListener('error', (e: any) => {
          if (!isMounted) return;
          console.error('Shaka Player Error:', e);
          setIsLoading(false);
          setIsError(true);
          setErrorMessage(e.detail?.message || 'Failed to load stream');
          onError?.({ message: e.detail?.message });
        });
      } catch (err: any) {
        if (!isMounted) return;
        console.error('Player init error:', err);
        setIsLoading(false);
        setIsError(true);
        setErrorMessage(err?.message || 'Failed to initialize player');
        onError?.({ message: err?.message });
      }
    };

    initPlayer();

    return () => {
      isMounted = false;
      if (player) {
        player.destroy().catch(() => {});
      }
    };
  }, [sourceUrl, autoPlay, onLoad, onError]);

  if (Platform.OS !== 'web') {
    return null;
  }

  return (
    <ThemedView style={styles.container}>
      <video
        ref={videoRef}
        style={styles.video}
        controls={useNativeControls}
        autoPlay={autoPlay}
        loop={isLooping}
        playsInline
      />
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#208AEF" />
          <ThemedText type="small" style={styles.loadingText}>
            Loading stream...
          </ThemedText>
        </View>
      )}
      {isError && (
        <View style={styles.errorOverlay}>
          <ThemedText type="default" style={styles.errorText}>
            ❌ Error Loading Video
          </ThemedText>
          <ThemedText type="small" style={styles.errorMessage}>
            {errorMessage}
          </ThemedText>
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000',
    borderRadius: Spacing.two,
    overflow: 'hidden',
    position: 'relative',
  },
  video: {
    width: '100%',
    height: '100%',
    borderWidth: 0,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.two,
  },
  loadingText: {
    color: '#fff',
    fontSize: 14,
  },
  errorOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.four,
    gap: Spacing.two,
  },
  errorText: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#fff',
  },
  errorMessage: {
    fontSize: 14,
    textAlign: 'center',
    color: '#fff',
    opacity: 0.8,
  },
});