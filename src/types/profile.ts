export interface Profile {
  id: string;
  name: string;
  imageIndex: number;
}

export interface NotificationsSettings {
  newReleases: boolean;
  pendingEpisodes: boolean;
}

export interface PlaybackHistoryItem {
  channelName: string;
  channelNumber?: number;
  stream?: string;
  timestamp: number;
}
