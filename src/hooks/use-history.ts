import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { Channel } from '@/utils/loadChannels';
import type { PlaybackHistoryItem } from '@/types/profile';

const HISTORY_KEY = 'playbackHistory';
const MAX_ITEMS = 50;

export function useHistory() {
  const [history, setHistory] = useState<PlaybackHistoryItem[]>([]);
  const hydratedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(HISTORY_KEY);
        if (!cancelled && saved !== null) {
          const parsed = JSON.parse(saved) as PlaybackHistoryItem[];
          if (Array.isArray(parsed)) setHistory(parsed);
        }
      } catch (error) {
        console.error('Error loading history:', error);
      } finally {
        if (!cancelled) hydratedRef.current = true;
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history)).catch((error) =>
      console.error('Error saving history:', error),
    );
  }, [history]);

  const addToHistory = useCallback((channel: Channel) => {
    setHistory((prev) => {
      const item: PlaybackHistoryItem = {
        channelName: channel.NOMBRE,
        channelNumber: channel['Nº'],
        stream: channel.STREAM,
        timestamp: Date.now(),
      };
      const filtered = prev.filter((h) => h.channelName !== item.channelName);
      return [item, ...filtered].slice(0, MAX_ITEMS);
    });
  }, []);

  const clearHistory = useCallback(() => setHistory([]), []);

  return { history, addToHistory, clearHistory };
}
