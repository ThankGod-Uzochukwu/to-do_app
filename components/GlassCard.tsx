// components/GlassCard.tsx
import { BlurView } from 'expo-blur';
import React from 'react';
import { View, ViewProps } from 'react-native';

interface GlassCardProps extends ViewProps {
    children: React.ReactNode;
    className?: string;
    intensity?: number;
}

export default function GlassCard({ children, className = '', intensity = 30, ...props }: GlassCardProps) {
    return (
        <BlurView
            intensity={intensity}
            tint="light"
            className={`rounded-2xl overflow-hidden border border-white/30 ${className}`}
            {...props}
        >
            <View className="bg-white/10 p-4">
                {children}
            </View>
        </BlurView>
    );
}
