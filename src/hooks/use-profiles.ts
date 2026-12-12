import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';

import { PROFILE_IMAGES } from '@/constants/profiles';
import type { Profile } from '@/types/profile';

const PROFILES_KEY = 'profiles';
const SELECTED_PROFILE_KEY = 'selectedProfile';
const DEFAULT_PROFILE: Profile = { id: '1', name: 'Perfil 1', imageIndex: 0 };

export function useProfiles() {
  const [profiles, setProfiles] = useState<Profile[]>([DEFAULT_PROFILE]);
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
  const hydratedRef = useRef(false);

  // Carga inicial (una sola vez)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [savedProfiles, savedSelected] = await Promise.all([
          AsyncStorage.getItem(PROFILES_KEY),
          AsyncStorage.getItem(SELECTED_PROFILE_KEY),
        ]);
        if (cancelled) return;
        if (savedProfiles !== null) {
          const parsed = JSON.parse(savedProfiles) as Profile[];
          if (Array.isArray(parsed) && parsed.length > 0) setProfiles(parsed);
        }
        const chosen =
          savedSelected !== null && (savedProfiles === null || (JSON.parse(savedProfiles) as Profile[]).some((p) => p.id === savedSelected))
            ? savedSelected
            : null;
        if (chosen !== null) setSelectedProfileId(chosen);
      } catch (error) {
        console.error('Error loading profiles:', error);
      } finally {
        if (!cancelled) hydratedRef.current = true;
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Persiste solo después de hidratar, para no sobrescribir con el valor por defecto
  useEffect(() => {
    if (!hydratedRef.current) return;
    AsyncStorage.setItem(PROFILES_KEY, JSON.stringify(profiles)).catch((error) =>
      console.error('Error saving profiles:', error),
    );
  }, [profiles]);

  useEffect(() => {
    if (!hydratedRef.current || selectedProfileId === null) return;
    AsyncStorage.setItem(SELECTED_PROFILE_KEY, selectedProfileId).catch((error) =>
      console.error('Error saving selected profile:', error),
    );
  }, [selectedProfileId]);

  // Si el perfil seleccionado ya no existe, selecciona el primero.
  // Derivado durante render en lugar de setState en efecto.
  const effectiveSelectedProfileId =
    selectedProfileId && profiles.some((p) => p.id === selectedProfileId)
      ? selectedProfileId
      : (profiles[0]?.id ?? null);

  const createProfile = useCallback(() => {
    const newId = Date.now().toString();
    const randomImageIndex = Math.floor(Math.random() * PROFILE_IMAGES.length);
    setProfiles((prev) => [
      ...prev,
      { id: newId, name: `Perfil ${prev.length + 1}`, imageIndex: randomImageIndex },
    ]);
  }, []);

  const deleteProfile = useCallback(
    (profileId: string) => {
      setProfiles((prev) => {
        if (prev.length === 1) {
          alert('Debes tener al menos un perfil');
          return prev;
        }
        const next = prev.filter((p) => p.id !== profileId);
        if (selectedProfileId === profileId) setSelectedProfileId(next[0].id);
        return next;
      });
    },
    [selectedProfileId],
  );

  const updateProfileName = useCallback((profileId: string, newName: string) => {
    setProfiles((prev) => prev.map((p) => (p.id === profileId ? { ...p, name: newName } : p)));
  }, []);

  const updateProfileImage = useCallback((profileId: string, imageIndex: number) => {
    setProfiles((prev) => prev.map((p) => (p.id === profileId ? { ...p, imageIndex } : p)));
  }, []);

  const selectedProfile = profiles.find((p) => p.id === effectiveSelectedProfileId) ?? null;

  return {
    profiles,
    selectedProfileId: effectiveSelectedProfileId,
    selectedProfile,
    setSelectedProfileId,
    createProfile,
    deleteProfile,
    updateProfileName,
    updateProfileImage,
  };
}
