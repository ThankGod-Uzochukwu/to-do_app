import { Slot } from 'expo-router';
import 'react-native-reanimated';
import { ThemeProvider } from '../contexts/ThemeContext';
import "../global.css";

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  return (
    <ThemeProvider>
      <Slot />
    </ThemeProvider>
  );
}
