import { Image } from 'expo-image';
import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedIcon } from '@/components/animated-icon';
import { ChannelList } from '@/components/channel-list';
import { ChannelSearchBar } from '@/components/channel-search-bar';
import { FeedCarousel } from '@/components/feed-carousel';
import { EditProfileModal } from '@/components/modals/edit-profile-modal';
import { EditProfilesModal } from '@/components/modals/edit-profiles-modal';
import { HistoryModal } from '@/components/modals/history-modal';
import { PlayerModal } from '@/components/modals/player-modal';
import { ProfileListModal } from '@/components/modals/profile-list-modal';
import { SettingsModal } from '@/components/modals/settings-modal';
import { ProfileAvatarButton } from '@/components/profile-avatar-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Font, MaxContentWidth, Spacing } from '@/constants/theme';
import { useHistory } from '@/hooks/use-history';
import { useProfiles } from '@/hooks/use-profiles';
import { useTheme } from '@/hooks/use-theme';
import type { Channel } from '@/utils/loadChannels';
import { loadChannels } from '@/utils/loadChannels';

export default function HomeScreen() {
  const theme = useTheme();
  const channels = React.useMemo(() => loadChannels(), []);

  const [selectedChannel, setSelectedChannel] = React.useState<Channel | null>(null);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [showSettings, setShowSettings] = React.useState(false);
  const [showHistory, setShowHistory] = React.useState(false);
  const [showEditProfile, setShowEditProfile] = React.useState(false);
  const [showProfileList, setShowProfileList] = React.useState(false);
  const [showEditProfiles, setShowEditProfiles] = React.useState(false);
  const [editingProfileId, setEditingProfileId] = React.useState<string | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = React.useState({
    newReleases: false,
    pendingEpisodes: false,
  });

  const {
    profiles,
    selectedProfileId,
    selectedProfile,
    setSelectedProfileId,
    createProfile,
    deleteProfile,
    updateProfileName,
    updateProfileImage,
  } = useProfiles();

  const { history, addToHistory, clearHistory } = useHistory();

  // Al editar desde "Editar Perfiles", se edita el perfil tocado; desde Ajustes, el seleccionado.
  const editingProfile = profiles.find((p) => p.id === editingProfileId) ?? selectedProfile;

  const handleChannelPress = React.useCallback(
    (channel: Channel) => {
      if (channel.STREAM) {
        setSelectedChannel(channel);
        addToHistory(channel);
      }
    },
    [addToHistory],
  );

  const playChannelByName = React.useCallback(
    (name: string) => {
      const channel = channels.find((c) => c.NOMBRE === name);
      if (channel) {
        setShowHistory(false);
        handleChannelPress(channel);
      }
    },
    [channels, handleChannelPress],
  );

  const filteredChannels = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return channels;
    return channels.filter(
      (channel) =>
        channel.NOMBRE?.toLowerCase().includes(query) ||
        channel['Nº']?.toString().includes(query) ||
        (channel.LOGO && channel.LOGO.toLowerCase().includes(query)),
    );
  }, [channels, searchQuery]);

  const handleSelectForEditing = React.useCallback((profileId: string) => {
    setEditingProfileId(profileId);
    setShowEditProfiles(false);
    setShowEditProfile(true);
  }, []);

  return (
    <ThemedView style={styles.container}>
      <TouchableOpacity onPress={() => setShowSettings(true)} style={styles.settingsButton}>
        <Image
          source={require('@/assets/images/tabIcons/settings.png')}
          style={[styles.settingsIcon, { tintColor: theme.text }]}
          contentFit="contain"
        />
      </TouchableOpacity>

      <ProfileAvatarButton profile={selectedProfile} onPress={() => setShowProfileList(true)} />

      <SafeAreaView style={styles.safeArea}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <ThemedView style={styles.feedSection}>
            <FeedCarousel />
          </ThemedView>

          <ThemedView style={styles.heroSection}>
            <AnimatedIcon />
            <ThemedText type="title" style={styles.title}>
              Welcome to&nbsp;Voxel TV
            </ThemedText>
          </ThemedView>

          <ChannelSearchBar value={searchQuery} onChangeText={setSearchQuery} />

          <ThemedText type="default" style={styles.channelsTitle}>
            Channels
          </ThemedText>

          <ChannelList channels={filteredChannels} onChannelPress={handleChannelPress} />
        </ScrollView>
      </SafeAreaView>

      <PlayerModal channel={selectedChannel} onClose={() => setSelectedChannel(null)} />

      <SettingsModal
        visible={showSettings}
        onClose={() => setShowSettings(false)}
        onShowEditProfile={() => setShowEditProfile(true)}
        onShowHistory={() => setShowHistory(true)}
        notificationsEnabled={notificationsEnabled}
        onToggleNewReleases={() =>
          setNotificationsEnabled((prev) => ({ ...prev, newReleases: !prev.newReleases }))
        }
        onTogglePendingEpisodes={() =>
          setNotificationsEnabled((prev) => ({ ...prev, pendingEpisodes: !prev.pendingEpisodes }))
        }
      />

      <HistoryModal
        visible={showHistory}
        onClose={() => setShowHistory(false)}
        history={history}
        onClearHistory={clearHistory}
        onPlayChannel={playChannelByName}
      />

      <EditProfileModal
        visible={showEditProfile}
        onClose={() => setShowEditProfile(false)}
        profile={editingProfile}
        onUpdateImage={updateProfileImage}
      />

      <ProfileListModal
        visible={showProfileList}
        onClose={() => setShowProfileList(false)}
        profiles={profiles}
        selectedProfileId={selectedProfileId}
        onSelectProfile={setSelectedProfileId}
        onCreateProfile={createProfile}
        onShowEditProfiles={() => {
          setShowProfileList(false);
          setShowEditProfiles(true);
        }}
      />

      <EditProfilesModal
        visible={showEditProfiles}
        onClose={() => setShowEditProfiles(false)}
        profiles={profiles}
        onUpdateName={updateProfileName}
        onDeleteProfile={deleteProfile}
        onSelectForEditing={handleSelectForEditing}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    flexDirection: 'row',
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
  },
  settingsButton: {
    position: 'absolute',
    top: Spacing.four,
    right: Spacing.two,
    zIndex: 100,
    padding: Spacing.three,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 20,
  },
  settingsIcon: {
    width: 32,
    height: 32,
  },
  scrollView: {
    flex: 1,
    width: '100%',
  },
  heroSection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.four,
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
  },
  feedSection: {
    paddingTop: Spacing.four,
    paddingHorizontal: Spacing.four,
  },
  title: {
    textAlign: 'center',
  },
  channelsTitle: {
    fontSize: 20,
    fontWeight: '400',
    textAlign: 'left',
    alignSelf: 'flex-start',
    marginTop: Spacing.four,
    fontFamily: Font.regular,
  },
});
