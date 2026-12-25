import React from 'react';
import { Platform } from 'react-native';
import { CustomVideoPlayerNative } from './CustomVideoPlayerNative';
import { WebPlayer } from './WebPlayer';

interface CustomVideoPlayerProps {
  sourceUrl: string;
  onLoad?: () => void;
  onError?: (error: { message?: string }) => void;
  isLooping?: boolean;
  useNativeControls?: boolean;
  autoPlay?: boolean;
}

export function CustomVideoPlayer(props: CustomVideoPlayerProps) {
  if (Platform.OS === 'web') {
    return <WebPlayer {...props} />;
  }
  return <CustomVideoPlayerNative {...props} />;
}