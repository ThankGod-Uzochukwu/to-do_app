// contexts/ThemeContext.tsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import { getTheme, setTheme, ThemeMode } from '../utils/themeStorage';

interface ThemeContextType {
    theme: ThemeMode;
    toggleTheme: () => void;
    isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType>({
    theme: 'light',
    toggleTheme: () => { },
    isDark: false,
});

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [theme, setThemeState] = useState<ThemeMode>('light');

    useEffect(() => {
        loadTheme();
    }, []);

    const loadTheme = async () => {
        const savedTheme = await getTheme();
        setThemeState(savedTheme);
    };

    const toggleTheme = async () => {
        const newTheme: ThemeMode = theme === 'light' ? 'dark' : 'light';
        setThemeState(newTheme);
        await setTheme(newTheme);
    };

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, isDark: theme === 'dark' }}>
            {children}
        </ThemeContext.Provider>
    );
};
