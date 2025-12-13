// app/(tabs)/explore.tsx

import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BackgroundWrapper from '../../components/BackgroundWrapper';
import { useTheme } from '../../contexts/ThemeContext';

export default function Settings() {
    const { isDark, toggleTheme } = useTheme();

    return (
        <BackgroundWrapper>
            <SafeAreaView className="flex-1 " >
                <ScrollView className="px-4 pt-4" showsVerticalScrollIndicator={false} contentContainerClassName="gap-4 pb-10">
                    {/* Header */}
                    <View className="pb-2">
                        <Text className={`text-4xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            Settings
                        </Text>
                    </View>

                    {/* Theme Toggle */}
                    <View className={`rounded-2xl overflow-hidden ${isDark ? 'bg-gray-800/80' : 'bg-white/80'} border ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                        <TouchableOpacity
                            onPress={toggleTheme}
                            className="p-4 flex-row items-center justify-between"
                            activeOpacity={0.7}
                        >
                            <View className="flex-row items-center gap-3">
                                <View className={`w-10 h-10 rounded-full items-center justify-center ${isDark ? 'bg-blue-500/20' : 'bg-blue-50'}`}>
                                    <Ionicons name={isDark ? 'moon' : 'sunny'} size={22} color={isDark ? '#60a5fa' : '#3b82f6'} />
                                </View>
                                <View className="gap-1">
                                    <Text className={`text-base font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                        Theme
                                    </Text>
                                    <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                        {isDark ? 'Dark Mode' : 'Light Mode'}
                                    </Text>
                                </View>
                            </View>
                            <Feather name="chevron-right" size={20} color={isDark ? '#9ca3af' : '#6b7280'} />
                        </TouchableOpacity>
                    </View>

                    {/* About Section */}
                    <View className={`rounded-2xl p-5 ${isDark ? 'bg-gray-800/80' : 'bg-white/80'} border ${isDark ? 'border-gray-700' : 'border-gray-200'} gap-3`}>
                        <View className="flex-row items-center gap-3">
                            <View className={`w-10 h-10 rounded-full items-center justify-center ${isDark ? 'bg-purple-500/20' : 'bg-purple-50'}`}>
                                <Ionicons name="information-circle" size={22} color={isDark ? '#a78bfa' : '#8b5cf6'} />
                            </View>
                            <Text className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                About
                            </Text>
                        </View>
                        <Text className={`${isDark ? 'text-gray-300' : 'text-gray-700'} leading-5`}>
                            MemoMosaic is your personal productivity companion. Create text notes, record voice memos,
                            manage tasks, and organize your thoughts all in one place.
                        </Text>
                    </View>

                    {/* Features */}
                    <View className={`rounded-2xl p-5 ${isDark ? 'bg-gray-800/80' : 'bg-white/80'} border ${isDark ? 'border-gray-700' : 'border-gray-200'} gap-3`}>
                        <View className="flex-row items-center gap-3">
                            <View className={`w-10 h-10 rounded-full items-center justify-center ${isDark ? 'bg-green-500/20' : 'bg-green-50'}`}>
                                <Feather name="star" size={20} color={isDark ? '#4ade80' : '#22c55e'} />
                            </View>
                            <Text className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                Features
                            </Text>
                        </View>
                        <View className="space-y-2">
                            {[
                                'Create and edit text notes',
                                'Record voice memos',
                                'Manage tasks with completion tracking',
                                'Edit tasks anytime',
                                'Light/Dark theme support',
                                'Offline storage with AsyncStorage',
                                'Beautiful gradient UI'
                            ].map((feature, index) => (
                                <View key={index} className="flex-row items-start gap-2 py-1">
                                    <Text className={`${isDark ? 'text-blue-400' : 'text-blue-600'}`}>•</Text>
                                    <Text className={`flex-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{feature}</Text>
                                </View>
                            ))}
                        </View>
                    </View>

                    {/* How to Use */}
                    <View className={`rounded-2xl p-5 ${isDark ? 'bg-gray-800/80' : 'bg-white/80'} border ${isDark ? 'border-gray-700' : 'border-gray-200'} gap-3`}>
                        <View className="flex-row items-center gap-3">
                            <View className={`w-10 h-10 rounded-full items-center justify-center ${isDark ? 'bg-orange-500/20' : 'bg-orange-50'}`}>
                                <Feather name="help-circle" size={20} color={isDark ? '#fb923c' : '#f97316'} />
                            </View>
                            <Text className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                How to Use
                            </Text>
                        </View>
                        <View className="space-y-3">
                            <View className="gap-1">
                                <Text className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Notes:</Text>
                                <Text className={isDark ? 'text-gray-300' : 'text-gray-700'}>
                                    Tap the blue + button to create text notes or record voice memos
                                </Text>
                            </View>
                            <View className="gap-1">
                                <Text className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Tasks:</Text>
                                <Text className={isDark ? 'text-gray-300' : 'text-gray-700'}>
                                    Tap the + button to add tasks, tap to complete, or edit anytime
                                </Text>
                            </View>
                            <View className="gap-1">
                                <Text className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Theme:</Text>
                                <Text className={isDark ? 'text-gray-300' : 'text-gray-700'}>
                                    Toggle between light and dark mode with the theme button above
                                </Text>
                            </View>
                            <Text className={`text-sm italic ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                All data is automatically saved locally on your device
                            </Text>
                        </View>
                    </View>
                </ScrollView>
            </SafeAreaView>
        </BackgroundWrapper>
    );
}
