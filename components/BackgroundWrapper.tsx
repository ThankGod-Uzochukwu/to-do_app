// components/BackgroundWrapper.tsx
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { View, ViewProps } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

interface BackgroundWrapperProps extends ViewProps {
    children: React.ReactNode;
    className?: string;
}

export default function BackgroundWrapper({ children, className = '', ...props }: BackgroundWrapperProps) {
    const { isDark } = useTheme();

    const lightColors: readonly [string, string, ...string[]] = ['#87CEEB', '#B0E0E6', '#ADD8E6', '#E0F4FF'];
    const darkColors: readonly [string, string, ...string[]] = ['#1a202c', '#2d3748', '#374151', '#1f2937']; return (
        <LinearGradient
            colors={isDark ? darkColors : lightColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ flex: 1 }}
            {...props}
        >
            <View className={`flex-1 ${className}`}>
                {children}
            </View>
        </LinearGradient>
    );
}
