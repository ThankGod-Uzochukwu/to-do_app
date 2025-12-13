// screens/Home.tsx
import Entypo from '@expo/vector-icons/Entypo';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { useFocusEffect } from '@react-navigation/native';
import { Audio as ExpoAudio } from 'expo-av';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  FlatList,
  ListRenderItemInfo,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BackgroundWrapper from '../../../components/BackgroundWrapper';
import { useTheme } from '../../../contexts/ThemeContext';
import { deleteNote as deleteNoteStorage, getAllNotes } from '../../../utils/noteStorage';


export type NoteType = 'create' | 'record' | 'ai';

export interface NoteItem {
  id: string;
  title: string;
  snippet: string;
  type: NoteType;
  uri: string;
  content?: string;
  createdAt: string;
  tags?: string[];
}

function ensureFileUri(uri: string) {
  return uri.startsWith('file://') ? uri : 'file://' + uri;
}

export default function Home() {
  const router = useRouter();
  const { shared } = useLocalSearchParams<{ shared?: string }>();
  const { isDark } = useTheme();

  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentPlayingUri, setCurrentPlayingUri] = useState<string | null>(null);

  const soundRef = useRef<ExpoAudio.Sound | null>(null);

  // Keep track so we only handle each shareId once
  const handledShareRef = useRef<Set<string>>(new Set());

  // Load existing notes
  const loadNotes = async () => {
    try {
      const fetched = await getAllNotes();
      const mapped: NoteItem[] = fetched.map(n => ({
        id: n._id,
        title: n.title,
        snippet:
          n.type === 'audio'
            ? 'Tap to play'
            : n.content
              ? n.content.slice(0, 80) + (n.content.length > 80 ? '...' : '')
              : '',
        type: n.type === 'audio' ? 'record' : (n.type as NoteType),
        uri: n.audio?.url || '',
        content: n.content,
        createdAt: n.createdAt,
        tags: n.tags,
      }));
      setNotes(mapped);
    } catch (e) {
      console.error('Failed to fetch notes from storage:', e);
    }
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNotes();
    setRefreshing(false);
  };

  useFocusEffect(
    React.useCallback(() => {
      loadNotes();
    }, [])
  );

  const toggleAudio = async (audioUri: string) => {
    const fileUri = ensureFileUri(audioUri);
    try {
      await ExpoAudio.setAudioModeAsync({ playsInSilentModeIOS: true });

      // Pause/resume if same track
      if (isPlaying && currentPlayingUri === fileUri && soundRef.current) {
        await soundRef.current.pauseAsync();
        setIsPlaying(false);
        return;
      }
      if (!isPlaying && currentPlayingUri === fileUri && soundRef.current) {
        await soundRef.current.playAsync();
        setIsPlaying(true);
        return;
      }

      // Unload prior
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }

      // Load & play new
      const { sound } = await ExpoAudio.Sound.createAsync(
        { uri: fileUri },
        { shouldPlay: true }
      );
      soundRef.current = sound;
      setCurrentPlayingUri(fileUri);
      setIsPlaying(true);

      sound.setOnPlaybackStatusUpdate(status => {
        if (!status.isLoaded) return;
        if (status.didJustFinish) {
          setIsPlaying(false);
          setCurrentPlayingUri(null);
        }
      });
    } catch (e) {
      console.error('Audio toggle error', e);
      Alert.alert('Audio Error', 'Could not play or pause the recording.');
    }
  };

  // **Handle incoming shared note - disabled for offline mode**
  useEffect(() => {
    if (!shared || handledShareRef.current.has(shared)) return;

    handledShareRef.current.add(shared);
    // Shared notes require external API - disabled for offline mode
    Alert.alert('Offline Mode', 'Shared notes are not available in offline mode.');
    /*
    (async () => {
      try {
        // 1) Fetch from share-service
        const sharedNote = await fetchSharedNote(shared);
        if (!sharedNote) {
          Alert.alert('Note not found', 'It may have expired or been deleted.');
          return;
        }
    
        // 2) Persist into local storage
        if (sharedNote.type === 'record' && sharedNote.content) {
          // voice note
          await createNote({
            type: 'audio',
            title: sharedNote.title || 'Shared Voice Note',
            audio: {
              url: sharedNote.content,
              duration: 0,
              format: sharedNote.content.toLowerCase().endsWith('.m4a') ? 'm4a' : 'mp3',
            },
            tags: ['received'],
          });
        } else {
          // text note
          await createNote({
            type: 'create',
            title: sharedNote.title || 'Shared Note',
            content: sharedNote.content || '',
            tags: ['received'],
          });
        }
    
        // 3) Reload the list (now includes the persisted shared note)
        await loadNotes();
    
        // 4) Auto‑play if voice note
        if (sharedNote.type === 'record' && sharedNote.content) {
          const fileUri = ensureFileUri(sharedNote.content);
          await toggleAudio(fileUri);
        } else {
          Alert.alert('Shared Note', sharedNote.title || 'You have a new note!');
        }
      } catch (err) {
            console.error('Error handling shared note:', err);
            Alert.alert('Error', 'Could not process the shared note.');
          }
        })();
        */
  }, [shared]); const onDelete = async (id: string) => {
    try {
      await deleteNoteStorage(id);
      setNotes(prev => prev.filter(n => n.id !== id));
    } catch (e) {
      console.error('Failed to delete note:', e);
    }
  };

  // Floating action menu...
  const ACTIONS = [
    { icon: <Entypo name="mic" size={22} color={isDark ? '#fff' : '#3b82f6'} />, route: '/home/record' },
    { icon: <FontAwesome6 name="pencil" size={18} color={isDark ? '#fff' : '#3b82f6'} />, route: '/home/create' },
  ];
  const anims = useRef(ACTIONS.map(() => new Animated.Value(0))).current;
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const tweens = anims.map((a, i) =>
      Animated.timing(a, {
        toValue: menuOpen ? 1 : 0,
        duration: menuOpen ? 200 : 150,
        delay: menuOpen ? i * 50 : (ACTIONS.length - 1 - i) * 30,
        easing: menuOpen ? Easing.out(Easing.ease) : Easing.in(Easing.ease),
        useNativeDriver: true,
      })
    );
    Animated.stagger(menuOpen ? 50 : 30, tweens).start();
  }, [menuOpen]);

  const renderNote = ({ item }: ListRenderItemInfo<NoteItem>) => {
    const tagStyles: Record<NoteType, string> = {
      create: 'bg-green-200 text-green-800',
      record: 'bg-blue-200 text-blue-800',
      ai: 'bg-purple-200 text-purple-800',
    };
    const timeString = new Date(item.createdAt).toLocaleTimeString();
    const isReceived = item.tags?.includes('received');

    return (
      <TouchableOpacity
        onPress={() => router.push(`/(tabs)/home/${item.id}`)}
        onLongPress={() =>
          Alert.alert('Delete Note', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => onDelete(item.id) },
          ])
        }
        className="mb-3"
        activeOpacity={0.7}
      >
        <View className={`rounded-2xl overflow-hidden ${isDark ? 'bg-gray-800/80' : 'bg-white/80'} border ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
          <View className="p-4 gap-2">
            <View className="flex-row justify-between items-start">
              <View className="flex-1 gap-1">
                <Text className={`text-base font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{item.title}</Text>
                <Text className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                  {new Date(item.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </Text>
              </View>
              <View className={`px-2 py-1 rounded-full ${tagStyles[item.type]}`}>
                <Text className="text-xs uppercase font-semibold">{item.type}</Text>
              </View>
            </View>
            <View className="flex-row items-center justify-between gap-3">
              <Text className={`flex-1 ${isDark ? 'text-gray-300' : 'text-gray-600'} text-sm`} numberOfLines={2}>
                {item.snippet}
              </Text>
              {item.type === 'record' && item.uri && (
                <TouchableOpacity
                  onPress={() => toggleAudio(item.uri)}
                  className={`p-2 rounded-full ${isDark ? 'bg-blue-500/20' : 'bg-blue-50'}`}
                  activeOpacity={0.7}
                >
                  <FontAwesome5
                    name={
                      isPlaying && currentPlayingUri === ensureFileUri(item.uri)
                        ? 'pause-circle'
                        : 'play-circle'
                    }
                    size={20}
                    color="#3b82f6"
                  />
                </TouchableOpacity>
              )}
            </View>
            {isReceived && (
              <View className="mt-3">
                <View className="bg-purple-200 text-purple-800 px-2 py-1 rounded-full self-start">
                  <Text className="text-xs font-semibold text-purple-800">
                    RECEIVED
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <BackgroundWrapper>
      <SafeAreaView className="flex-1">
        <View className="px-4 pt-4 flex-1">
          {/* Header */}
          <View className="pb-6 gap-3">
            <Text className={`text-4xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              My Notes
            </Text>
            {notes.length > 0 && (
              <View className="flex-row items-center gap-4">
                <View className={`px-3 py-1 rounded-full ${isDark ? 'bg-green-500/20' : 'bg-green-100'}`}>
                  <Text className={`text-sm font-semibold ${isDark ? 'text-green-300' : 'text-green-700'}`}>
                    {notes.filter(n => n.type === 'create').length} Text
                  </Text>
                </View>
                <View className={`px-3 py-1 rounded-full ${isDark ? 'bg-blue-500/20' : 'bg-blue-100'}`}>
                  <Text className={`text-sm font-semibold ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>
                    {notes.filter(n => n.type === 'record').length} Voice
                  </Text>
                </View>
              </View>
            )}
          </View>

          <FlatList
            data={notes}
            keyExtractor={n => n.id}
            renderItem={renderNote}
            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={isDark ? '#60a5fa' : '#3b82f6'}
              />
            }
            contentContainerClassName="pb-4"
          />
        </View>

        {/* Floating Action Button */}
        <View className="absolute bottom-6 right-6 items-center gap-3">
          {menuOpen && (
            <View className="gap-3">
              {ACTIONS.map((a, i) => {
                const translateY = anims[i].interpolate({ inputRange: [0, 1], outputRange: [20, 0] });
                return (
                  <Animated.View key={i} style={{ transform: [{ translateY }], opacity: anims[i] }}>
                    <TouchableOpacity
                      className={`w-12 h-12 rounded-full ${isDark ? 'bg-gray-700' : 'bg-white'} items-center justify-center shadow-xl border ${isDark ? 'border-gray-600' : 'border-gray-200'}`}
                      onPress={() => {
                        setMenuOpen(false);
                        router.push(a.route as any);
                      }}
                      activeOpacity={0.8}
                    >
                      {a.icon}
                    </TouchableOpacity>
                  </Animated.View>
                );
              })}
            </View>
          )}
          <TouchableOpacity
            className="w-14 h-14 rounded-full bg-blue-600 items-center justify-center shadow-xl"
            onPress={() => setMenuOpen(o => !o)}
            activeOpacity={0.8}
          >
            <Entypo name={menuOpen ? "cross" : "plus"} size={32} color="white" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </BackgroundWrapper>
  );
}
