// app/(tabs)/home/record.tsx

import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import { Audio } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Text, TouchableOpacity, View } from 'react-native';
import BackgroundWrapper from '../../../components/BackgroundWrapper';
import GlassCard from '../../../components/GlassCard';
import { useTheme } from '../../../contexts/ThemeContext';
import { createNote } from '../../../utils/noteStorage';

const RECORDING_OPTIONS: Audio.RecordingOptions = {
  android: {
    extension: '.m4a',
    outputFormat: 2,
    audioEncoder: 3,
    sampleRate: 44100,
    numberOfChannels: 2,
    bitRate: 128000,
  },
  ios: {
    extension: '.caf',
    audioQuality: 2,
    sampleRate: 44100,
    numberOfChannels: 2,
    bitRate: 128000,
    linearPCMBitDepth: 16,
    linearPCMIsBigEndian: false,
    linearPCMIsFloat: false,
  },
  web: {
    mimeType: undefined,
    bitsPerSecond: undefined,
  },
};

export default function Record() {
  const router = useRouter();
  const { isDark } = useTheme();
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isRecording) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isRecording]);

  const startRecording = async () => {
    const { status } = await Audio.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Microphone permission is required to record.');
      return;
    }

    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const rec = new Audio.Recording();
      await rec.prepareToRecordAsync(RECORDING_OPTIONS);
      await rec.startAsync();
      setRecording(rec);
      setIsRecording(true);
    } catch (err) {
      console.error('Failed to start recording', err);
      Alert.alert('Recording Error', 'Could not start recording.');
    }
  };

  const stopRecording = async () => {
    if (!recording) return;

    try {
      await recording.stopAndUnloadAsync();
    } catch (err) {
      console.error('Failed to stop recording', err);
    }

    const rawUri = recording.getURI();
    setIsRecording(false);

    if (!rawUri) {
      Alert.alert('Error', 'Recording failed to produce a file.');
      return;
    }

    const ext = rawUri.split('.').pop() || 'm4a';

    let durationSeconds = 0;
    try {
      const status = await recording.getStatusAsync();
      durationSeconds = status.durationMillis ? status.durationMillis / 1000 : 0;
    } catch (err) {
      console.error('Could not get recording duration', err);
    }

    try {
      await createNote({
        type: 'audio',
        title: 'Voice Note',
        audio: {
          url: rawUri,
          duration: durationSeconds,
          format: ext,
        },
        tags: [],
      });
      router.replace('/(tabs)/home');
    } catch (err) {
      console.error('Failed to create audio note:', err);
      Alert.alert('Save Error', 'Could not save audio note.');
    }
  };

  return (
    <BackgroundWrapper>
      <View className="flex-1 items-center justify-center px-6">
        <GlassCard className="w-full max-w-md p-12 items-center">
          {/* Status Text */}
          <View className="items-center mb-10">
            <Text className={`text-3xl font-bold mb-3 ${isDark ? 'text-white' : 'text-blue-900'}`}>
              {isRecording ? 'Recording' : 'Voice Note'}
            </Text>
            <Text className={`text-base ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
              {isRecording ? 'Tap to stop and save' : 'Tap microphone to start'}
            </Text>
          </View>

          {/* Animated Recording Button */}
          <View className="relative items-center justify-center mb-10">
            {/* Outer Pulse Ring - only visible when recording */}
            {isRecording && (
              <Animated.View
                style={{
                  position: 'absolute',
                  width: 160,
                  height: 160,
                  borderRadius: 80,
                  backgroundColor: isDark ? 'rgba(239, 68, 68, 0.2)' : 'rgba(239, 68, 68, 0.15)',
                  transform: [{ scale: pulseAnim }],
                }}
              />
            )}

            {/* Main Button */}
            <TouchableOpacity
              onPress={isRecording ? stopRecording : startRecording}
              activeOpacity={0.8}
              className="items-center justify-center"
            >
              <LinearGradient
                colors={isRecording
                  ? ['#ef4444', '#dc2626', '#b91c1c']
                  : isDark
                    ? ['#3b82f6', '#2563eb', '#1d4ed8']
                    : ['#60a5fa', '#3b82f6', '#2563eb']
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                className="w-32 h-32 rounded-full items-center justify-center shadow-lg"
                style={{
                  shadowColor: isRecording ? '#ef4444' : '#3b82f6',
                  shadowOffset: { width: 0, height: 8 },
                  shadowOpacity: 0.3,
                  shadowRadius: 12,
                  elevation: 8,
                }}
              >
                <FontAwesome5
                  name={isRecording ? 'stop' : 'microphone'}
                  size={isRecording ? 40 : 48}
                  color="white"
                />
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Recording Indicator */}
          {isRecording && (
            <View className="flex-row items-center mb-10">
              <View className="w-3 h-3 rounded-full bg-red-500 animate-pulse mr-4" />
              <Text className={`text-sm font-medium ${isDark ? 'text-red-400' : 'text-red-600'}`}>
                Recording in progress...
              </Text>
            </View>
          )}

          {/* Info Text */}
          {!isRecording && (
            <View className={`w-full p-5 rounded-xl ${isDark ? 'bg-blue-900/20' : 'bg-blue-50'}`}>
              <Text className={`text-sm text-center leading-5 ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>
                💡 Your voice note will be saved automatically after recording
              </Text>
            </View>
          )}
        </GlassCard>
      </View>
    </BackgroundWrapper>
  );
}
