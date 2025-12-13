// app/(tabs)/home/[id].tsx

import Feather from '@expo/vector-icons/Feather';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Audio } from 'expo-av';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Markdown from 'react-native-markdown-display';
import { useTheme } from '../../../contexts/ThemeContext';
import { deleteNote as deleteNoteStorage, getNoteById, updateNote } from '../../../utils/noteStorage';

export type NoteType = 'create' | 'record' | 'ai';

export interface NoteItem {
  id: string;
  title: string;
  snippet: string;
  type: NoteType;
  uri: string;
  content?: string;
  createdAt: string;
}

// Ensure URIs always start with file://
function ensureFileUri(uri: string) {
  return uri.startsWith('file://') ? uri : 'file://' + uri;
}

export default function NoteDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { isDark } = useTheme();
  const soundRef = useRef<Audio.Sound | null>(null);

  const [note, setNote] = useState<NoteItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);

  // Editing state
  const [isEditingText, setIsEditingText] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');

  // Load note
  useEffect(() => {
    (async () => {
      try {
        const fetched = await getNoteById(id);
        if (!fetched) {
          Alert.alert('Error', 'Note not found.', [
            {
              text: 'OK',
              onPress: () => router.replace({ pathname: '/(tabs)/home' }),
            },
          ]);
          return;
        }
        const mapped: NoteItem = {
          id: fetched._id,
          title: fetched.title,
          snippet:
            fetched.type === 'audio'
              ? 'Tap to play'
              : fetched.content
                ? fetched.content.slice(0, 80) + (fetched.content.length > 80 ? '...' : '')
                : '',
          type: fetched.type === 'audio' ? 'record' : (fetched.type as NoteType),
          uri: fetched.audio?.url ?? '',
          content: fetched.content,
          createdAt: fetched.createdAt,
        };
        setNote(mapped);
        setEditTitle(mapped.title);
        setEditContent(mapped.content ?? '');
      } catch (err) {
        console.error('Failed to fetch note', err);
        Alert.alert('Error', 'Failed to load note.', [
          {
            text: 'OK',
            onPress: () => router.replace({ pathname: '/(tabs)/home' }),
          },
        ]);
      } finally {
        setLoading(false);
      }
    })();

    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync().catch(console.error);
      }
    };
  }, [id]);

  // Play / Pause audio
  const handlePlayPause = async () => {
    if (!note?.uri) return;
    try {
      const fileUri = ensureFileUri(note.uri);
      await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });

      if (soundRef.current) {
        const status = await soundRef.current.getStatusAsync();
        if (status.isLoaded) {
          if (status.isPlaying) {
            await soundRef.current.pauseAsync();
            setIsPlaying(false);
          } else {
            await soundRef.current.playAsync();
            setIsPlaying(true);
          }
          return;
        } else {
          await soundRef.current.unloadAsync();
          soundRef.current = null;
        }
      }

      const { sound } = await Audio.Sound.createAsync(
        { uri: fileUri },
        { shouldPlay: true }
      );
      soundRef.current = sound;
      setIsPlaying(true);
      sound.setOnPlaybackStatusUpdate(status => {
        if (!status.isLoaded) return;
        setDuration(status.durationMillis ? status.durationMillis / 1000 : 0);
        setPosition(status.positionMillis ? status.positionMillis / 1000 : 0);
        if (status.didJustFinish) {
          setIsPlaying(false);
          setPosition(0);
        }
      });
    } catch (e) {
      console.error('Audio play/pause error', e);
      Alert.alert('Audio Error', 'Could not play/pause recording.');
    }
  };

  // Delete note
  const handleDelete = () => {
    Alert.alert('Delete Note', 'Are you sure you want to delete this note?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteNoteStorage(id);
            router.replace({ pathname: '/(tabs)/home' });
          } catch (err) {
            console.error('Delete failed', err);
            Alert.alert('Error', 'Failed to delete note.');
          }
        },
      },
    ]);
  };

  // Save text edits
  const handleSaveText = async () => {
    if (!note || (note.type !== 'create' && note.type !== 'ai')) return;

    let trimmedTitle = editTitle.trim() || (note.type === 'ai' ? 'AI Note' : 'Untitled');
    if (trimmedTitle.length > 30) {
      trimmedTitle = trimmedTitle.slice(0, 30) + '...';
    }
    const trimmedContent = editContent.trim();
    const newSnippet = trimmedContent.slice(0, 80) + (trimmedContent.length > 80 ? '...' : '');
    const noteType: 'create' | 'ai' = note.type;

    try {
      await updateNote(id, {
        type: noteType,
        title: trimmedTitle,
        content: trimmedContent,
      });
      setNote({ ...note, title: trimmedTitle, content: trimmedContent, snippet: newSnippet });
      setIsEditingText(false);
    } catch (err) {
      console.error('Save text failed', err);
      Alert.alert('Error', 'Failed to save changes.');
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" />
      </View>
    );
  }
  if (!note) return null;

  // Record note view
  if (note.type === 'record') {
    const formatTime = (seconds: number) => {
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
      <SafeAreaView className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-white'}`}>
        <ScrollView className="flex-1 px-6 pt-16" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="gap-1 mb-8">
            <View className="flex-row items-center gap-2 mb-2">
              <View className={`p-2 rounded-full ${isDark ? 'bg-purple-900/30' : 'bg-purple-100'}`}>
                <FontAwesome5 name="microphone" size={20} color={isDark ? '#c084fc' : '#9333ea'} />
              </View>
              <Text className={`text-sm font-medium ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>
                Voice Note
              </Text>
            </View>
            <Text className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {note.title || 'Voice Note'}
            </Text>
            {note.createdAt && (
              <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                {new Date(note.createdAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </Text>
            )}
          </View>

          {/* Audio Player Card */}
          <View className={`p-6 rounded-2xl mb-6 ${isDark ? 'bg-gradient-to-br from-gray-800 to-gray-900' : 'bg-gradient-to-br from-blue-50 to-purple-50'}`}
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.1,
              shadowRadius: 12,
              elevation: 4,
            }}
          >
            {/* Play/Pause Button */}
            <View className="items-center mb-6">
              <TouchableOpacity
                onPress={handlePlayPause}
                activeOpacity={0.8}
                className={`w-20 h-20 rounded-full items-center justify-center ${isPlaying ? 'bg-purple-600' : 'bg-blue-600'}`}
                style={{
                  shadowColor: isPlaying ? '#9333ea' : '#3b82f6',
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: 0.4,
                  shadowRadius: 10,
                  elevation: 6,
                }}
              >
                <FontAwesome5
                  name={isPlaying ? 'pause' : 'play'}
                  size={28}
                  color="white"
                  style={{ marginLeft: isPlaying ? 0 : 4 }}
                />
              </TouchableOpacity>
            </View>

            {/* Progress Bar */}
            <View className="gap-2">
              <View className={`h-2 rounded-full overflow-hidden ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                <View
                  className={`h-full ${isPlaying ? 'bg-purple-600' : 'bg-blue-600'}`}
                  style={{ width: duration > 0 ? `${(position / duration) * 100}%` : '0%' }}
                />
              </View>
              <View className="flex-row justify-between">
                <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  {formatTime(position)}
                </Text>
                <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  {formatTime(duration)}
                </Text>
              </View>
            </View>
          </View>

          {/* Transcript Section */}
          {note.content && (
            <View className="mb-6">
              <Text className={`text-lg font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Transcript
              </Text>
              <View className={`p-4 rounded-xl ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                <Text className={`text-base leading-6 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  {note.content}
                </Text>
              </View>
            </View>
          )}

          {/* Action Buttons */}
          <View className="flex-row gap-3 pb-8">
            <TouchableOpacity
              onPress={handleDelete}
              className={`flex-1 py-4 rounded-xl items-center ${isDark ? 'bg-red-900/30' : 'bg-red-50'}`}
              activeOpacity={0.8}
            >
              <View className="flex-row items-center gap-2">
                <MaterialIcons name="delete-outline" size={20} color={isDark ? '#fca5a5' : '#dc2626'} />
                <Text className={`font-semibold ${isDark ? 'text-red-400' : 'text-red-600'}`}>Delete</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/home/record')}
              className="flex-1 py-4 rounded-xl bg-blue-600 items-center"
              activeOpacity={0.8}
              style={{
                shadowColor: '#3b82f6',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 4,
              }}
            >
              <View className="flex-row items-center gap-2">
                <FontAwesome5 name="plus" size={16} color="white" />
                <Text className="text-white font-semibold">New Recording</Text>
              </View>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Create note view / edit
  if (note.type === 'create') {
    if (isEditingText) {
      return (
        <SafeAreaView className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-white'}`}>
          <ScrollView showsVerticalScrollIndicator={false} className="flex-1 px-6 pt-16 pb-6">
            {/* Header */}
            <View className="gap-1 mb-8">
              <Text className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Edit Note
              </Text>
              <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Make changes to your note
              </Text>
            </View>

            {/* Title Input */}
            <View className="gap-2 mb-6">
              <View className="flex-row justify-between items-center">
                <Text className={`text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Title
                </Text>
                <Text className={`text-xs ${editTitle.length > 25 ? 'text-orange-500' : isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                  {editTitle.length}/30
                </Text>
              </View>
              <TextInput
                className={`border-2 ${isDark ? 'border-gray-600 text-white bg-gray-800' : 'border-gray-300 text-gray-900 bg-white'} rounded-xl px-4 py-3 text-base`}
                value={editTitle}
                placeholderTextColor={isDark ? '#9ca3af' : '#6b7280'}
                placeholder="Enter title"
                onChangeText={setEditTitle}
              />
            </View>

            {/* Content Input */}
            <View className="gap-2 mb-8">
              <View className="flex-row justify-between items-center">
                <Text className={`text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Content
                </Text>
                <Text className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                  {editContent.length} characters
                </Text>
              </View>
              <TextInput
                className={`border-2 ${isDark ? 'border-gray-600 text-white bg-gray-800' : 'border-gray-300 text-gray-900 bg-white'} rounded-xl px-4 py-3 text-base min-h-[200px]`}
                value={editContent}
                placeholderTextColor={isDark ? '#9ca3af' : '#6b7280'}
                placeholder="Write your content..."
                onChangeText={setEditContent}
                multiline
                textAlignVertical="top"
              />
            </View>

            {/* Action Buttons */}
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => setIsEditingText(false)}
                className={`flex-1 py-4 rounded-xl ${isDark ? 'bg-gray-800' : 'bg-gray-200'}`}
                activeOpacity={0.8}
              >
                <Text className={`text-center font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSaveText}
                className="flex-1 py-4 rounded-xl bg-blue-600"
                activeOpacity={0.8}
                style={{
                  shadowColor: '#3b82f6',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 4,
                }}
              >
                <View className="flex-row items-center justify-center gap-2">
                  <Feather name="save" size={18} color="white" />
                  <Text className="text-white font-semibold">Save Changes</Text>
                </View>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </SafeAreaView>
      );
    }
    return (
      <SafeAreaView className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-white'}`}>
        <ScrollView showsVerticalScrollIndicator={false} className="flex-1 px-6 pt-16">
          {/* Header with Actions */}
          <View className="gap-4 mb-6">
            <View className="flex-row justify-between items-start">
              <View className="flex-1 pr-4 gap-1">
                <View className="flex-row items-center gap-2 mb-2">
                  <View className={`p-2 rounded-full ${isDark ? 'bg-blue-900/30' : 'bg-blue-100'}`}>
                    <Feather name="file-text" size={16} color={isDark ? '#60a5fa' : '#2563eb'} />
                  </View>
                  <Text className={`text-sm font-medium ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                    Text Note
                  </Text>
                </View>
                <Text className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {note.title || 'Untitled Note'}
                </Text>
                {note.createdAt && (
                  <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    {new Date(note.createdAt).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </Text>
                )}
              </View>
              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={() => setIsEditingText(true)}
                  className={`p-3 rounded-xl ${isDark ? 'bg-blue-900/30' : 'bg-blue-100'}`}
                  activeOpacity={0.7}
                >
                  <Feather name="edit-2" size={20} color={isDark ? '#60a5fa' : '#2563eb'} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleDelete}
                  className={`p-3 rounded-xl ${isDark ? 'bg-red-900/30' : 'bg-red-100'}`}
                  activeOpacity={0.7}
                >
                  <MaterialIcons name="delete-outline" size={20} color={isDark ? '#fca5a5' : '#dc2626'} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Content Card */}
          <View
            className={`p-5 rounded-2xl mb-8 ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.05,
              shadowRadius: 8,
              elevation: 2,
            }}
          >
            <Markdown
              style={{
                body: {
                  color: isDark ? '#e5e7eb' : '#374151',
                  fontSize: 16,
                  lineHeight: 24,
                },
                heading1: { color: isDark ? '#fff' : '#111827', fontSize: 28, fontWeight: 'bold', marginBottom: 12 },
                heading2: { color: isDark ? '#fff' : '#111827', fontSize: 24, fontWeight: 'bold', marginBottom: 10 },
                heading3: { color: isDark ? '#fff' : '#111827', fontSize: 20, fontWeight: '600', marginBottom: 8 },
                strong: { color: isDark ? '#fff' : '#111827', fontWeight: 'bold' },
                em: { fontStyle: 'italic' },
                code_inline: {
                  backgroundColor: isDark ? '#374151' : '#e5e7eb',
                  color: isDark ? '#60a5fa' : '#2563eb',
                  padding: 4,
                  borderRadius: 4,
                },
                fence: {
                  backgroundColor: isDark ? '#1f2937' : '#f3f4f6',
                  padding: 12,
                  borderRadius: 8,
                  marginVertical: 8,
                },
                link: { color: '#3b82f6', textDecorationLine: 'underline' },
              }}
            >
              {note.content ?? note.snippet}
            </Markdown>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return null;
}
