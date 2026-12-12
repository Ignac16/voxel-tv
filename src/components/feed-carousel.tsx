import { Image } from 'expo-image';
import React, { useRef } from 'react';
import type { ScrollViewInstance } from 'react-native';
import {
  AppState,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/**
 * Banners del feed de estrenos.
 * Para añadir uno: copia el PNG/JPG en src/constants/series/tv-channels/ y añade
 * una línea aquí. `title` es lo que se lee bajo el banner.
 */
const FEED: { title: string; image: number }[] = [
  { title: 'Colón ADN: su verdadero origen', image: require('@/constants/series/tv-channels/clonadn.jpg') },
  { title: 'El último desafío', image: require('@/constants/series/tv-channels/elultimodesafio.jpg') },
  { title: 'La bestia', image: require('@/constants/series/tv-channels/labestia.jpg') },
  { title: 'La voz', image: require('@/constants/series/tv-channels/lavoz.jpg') },
  { title: 'Una bonita mañana', image: require('@/constants/series/tv-channels/unabonitamañana.jpg') },
];

/**
 * Carrusel horizontal de estrenos con paginación por banner.
 * No toca nada de la pantalla: se inserta como un bloque más del scroll.
 */
export function FeedCarousel() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [index, setIndex] = React.useState(0);
  // Se pausa mientras el usuario desliza, y se reanuda al soltar.
  const [paused, setPaused] = React.useState(false);
  // También se pausa con la app en segundo plano para no avanzar a ciegas.
  const [appActive, setAppActive] = React.useState(AppState.currentState === 'active');

  React.useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) =>
      setAppActive(state === 'active'),
    );
    return () => subscription.remove();
  }, []);

  const pageWidth = width - Spacing.four * 2;
  const cardWidth = pageWidth - Spacing.three * 2;

  const onMomentumEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = event.nativeEvent.contentOffset.x;
    setIndex(Math.round(x / pageWidth));
    setPaused(false);
  };

  // Avance automático cada 5 s.
  React.useEffect(() => {
    if (paused || !appActive || FEED.length < 2) {
      return;
    }

    const timer = setTimeout(() => {
      const next = (index + 1) % FEED.length;
      scrollRef.current?.scrollTo({ x: next * pageWidth, animated: true });
      setIndex(next);
    }, 5000);

    return () => clearTimeout(timer);
  }, [index, paused, appActive, pageWidth]);

  return (
    <View style={styles.container}>
      <ThemedText type="default" style={styles.sectionTitle}>
        Estrenos
      </ThemedText>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScrollBeginDrag={() => setPaused(true)}
        onMomentumScrollEnd={onMomentumEnd}
        style={styles.scroll}>
        {FEED.map((item) => (
          <View key={item.title} style={[styles.page, { width: pageWidth }]}>
            <View
              style={[
                styles.card,
                {
                  width: cardWidth,
                  backgroundColor: theme.backgroundElement,
                  borderColor: 'rgba(128,128,128,0.25)',
                },
              ]}>
              <Image
                source={item.image}
                style={styles.image}
                contentFit="cover"
                transition={200}
              />
              <ThemedText type="small" numberOfLines={1} style={styles.caption}>
                {item.title}
              </ThemedText>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.dots}>
        {FEED.map((item, i) => (
          <View
            key={item.title}
            style={[
              styles.dot,
              {
                backgroundColor: i === index ? theme.text : theme.textSecondary,
                opacity: i === index ? 1 : 0.35,
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.three,
  },
  sectionTitle: {
    fontSize: 20,
    marginBottom: Spacing.two,
  },
  scroll: {
    marginHorizontal: -Spacing.four,
  },
  page: {
    alignItems: 'center',
  },
  card: {
    width: '100%',
    borderRadius: Spacing.three,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
  image: {
    width: '100%',
    aspectRatio: 16 / 9,
  },
  caption: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.one,
    marginTop: Spacing.two,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
