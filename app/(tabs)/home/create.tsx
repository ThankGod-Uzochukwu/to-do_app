// app/(tabs)/home/create.tsx

import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView
} from 'react-native';
import BackgroundWrapper from '../../../components/BackgroundWrapper';
import GlassCard from '../../../components/GlassCard';
import { useTheme } from '../../../contexts/ThemeContext';
import { createNote } from '../../../utils/noteStorage';

export default function Create() {
  const router = useRouter();
  const { isDark } = useTheme();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [isFocusedTitle, setIsFocusedTitle] = useState(false);
  const [isFocusedBody, setIsFocusedBody] = useState(false);

  const handleSave = async () => {
    if (!body.trim()) {
      Alert.alert('Empty Note', 'Please write something before saving.');
      return;
    }

    try {
      await createNote({
        type: 'create',
        title: title.slice(0, 100) || 'Untitled Note',
        content: body.trim(),
        tags: [],
      });
      router.replace('/(tabs)/home');
    } catch (err) {
      console.error('Failed to create note:', err);
      Alert.alert('Error', 'Could not save note. Please try again.');
    }
  };

  return (
    <BackgroundWrapper>
      {/* <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', android: undefined })}
        className="flex-1 px-4"
      > */}
        <ScrollView showsVerticalScrollIndicator={false}>
          <GlassCard className="mt-16 p-10">
            {/* Header */}
            <View className="mb-8">
              <Text className={`text-4xl font-bold mb-2 ${isDark ? 'text-white' : 'text-blue-900'}`}>
                Create Note
              </Text>
              <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Capture your thoughts and ideas
              </Text>
            </View>

            {/* Title Input */}
            <View className="mb-8">
              <View className="flex-row justify-between items-center mb-3">
                <Text className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Title
                </Text>
                <Text className={`text-xs ${title.length > 80 ? 'text-orange-500' : isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                  {title.length}/100
                </Text>
              </View>
              <TextInput
                className={`border-2 ${isFocusedTitle
                  ? isDark ? 'border-blue-500' : 'border-blue-600'
                  : isDark ? 'border-gray-600' : 'border-gray-300'
                  } ${isDark ? 'text-white bg-white/10' : 'text-gray-900 bg-white/70'} rounded-xl px-5 py-4 text-base`}
                placeholder="Enter a title (optional)"
                placeholderTextColor={isDark ? '#9ca3af' : '#6b7280'}
                value={title}
                onChangeText={setTitle}
                onFocus={() => setIsFocusedTitle(true)}
                onBlur={() => setIsFocusedTitle(false)}
                maxLength={100}
              />
            </View>

            {/* Body Input */}
            <View className="mb-8">
              <View className="flex-row justify-between items-center mb-3">
                <Text className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Content
                </Text>
                <Text className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                  {body.length} characters
                </Text>
              </View>
              <TextInput
                className={`border-2 ${isFocusedBody
                  ? isDark ? 'border-blue-500' : 'border-blue-600'
                  : isDark ? 'border-gray-600' : 'border-gray-300'
                  } ${isDark ? 'text-white bg-white/10' : 'text-gray-900 bg-white/70'} rounded-xl px-5 py-4 text-base min-h-[180px]`}
                placeholder="Write your note here...\n\nYou can use markdown formatting:
- **bold**
- *italic*
- # headers"
                placeholderTextColor={isDark ? '#9ca3af' : '#6b7280'}
                value={body}
                onChangeText={setBody}
                onFocus={() => setIsFocusedBody(true)}
                onBlur={() => setIsFocusedBody(false)}
                multiline
                textAlignVertical="top"
              />
            </View>

            {/* Save Button */}
            <TouchableOpacity
              onPress={handleSave}
              activeOpacity={0.8}
              className={`rounded-xl py-5 items-center shadow-lg mb-8 ${body.trim() ? 'bg-blue-600' : isDark ? 'bg-gray-700' : 'bg-gray-300'
                }`}
              style={{
                shadowColor: '#3b82f6',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: body.trim() ? 0.3 : 0,
                shadowRadius: 8,
                elevation: body.trim() ? 4 : 0,
              }}
              disabled={!body.trim()}
            >
              <View className="flex-row items-center">
                <FontAwesome5 name="save" size={18} color="white" />
                <Text className="text-white text-lg font-semibold ml-3">Save Note</Text>
              </View>
            </TouchableOpacity>

            {/* Helper Text */}
            <View className={`p-4 rounded-xl ${isDark ? 'bg-gray-800/50' : 'bg-gray-100/80'}`}>
              <Text className={`text-xs text-center leading-5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                💡 Tip: Use markdown syntax for rich formatting
              </Text>
            </View>
          </GlassCard>
        </ScrollView>
      {/* </KeyboardAvoidingView> */}
    </BackgroundWrapper>
  );
}
