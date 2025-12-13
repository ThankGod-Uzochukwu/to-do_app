# To-Do App - Task & Note Management

A modern, offline-first React Native application for managing tasks and notes with voice recording capabilities, built with Expo and TypeScript.

## View here

```bash
https://appetize.io/app/b_jwqgo7kvpigz4i5g3mbvnc6kda
```
## Download the APK here

```bash
https://expo.dev/accounts/thankgod_uzochukwu/projects/to-do_app/builds/bdc95098-ed35-4005-9570-8dc912585234
```
## Features

### 📝 Note Management
- **Text Notes**: Create and edit rich text notes with titles
- **Voice Notes**: Record audio notes with playback controls
- **Markdown Support**: View formatted content in note details
- **Local Storage**: All data persisted locally using AsyncStorage

### ✅ Task Management
- **Create Tasks**: Add tasks with titles and descriptions
- **Edit Tasks**: Modify existing tasks inline
- **Mark Complete/Incomplete**: Toggle task completion status
- **Delete Tasks**: Remove tasks you no longer need
- **Statistics**: View task completion metrics at a glance

### 🎨 Themes
- **Light/Dark Mode**: Toggle between light and dark themes
- **Persistent Theme**: Theme preference saved locally
- **Dynamic Backgrounds**: Beautiful gradients that adapt to theme
- **Glass Morphism**: Modern UI with blur effects

### 🎯 Modern UI/UX
- **Card-Based Layout**: Clean, organized interface
- **Statistics Badges**: Visual indicators for notes and tasks
- **Floating Action Button**: Quick access to create notes
- **Empty States**: Helpful messages when no content exists
- **Responsive Design**: Works seamlessly on all device sizes

## Tech Stack

- **Framework**: React Native with Expo SDK 54
- **Language**: TypeScript
- **Routing**: Expo Router (file-based navigation)
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **Storage**: AsyncStorage v2.2.0
- **Audio**: expo-av for recording and playback
- **UI Components**: 
  - expo-linear-gradient for backgrounds
  - expo-blur for glass morphism effects
  - react-native-markdown-display for rendering
  - @expo/vector-icons for iconography

## Installation

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator (for Mac) or Android Emulator

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd to-do_app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npx expo start
   ```

4. **Run on your device**
   - **iOS**: Press `i` in the terminal or scan QR code with Expo Go app
   - **Android**: Press `a` in the terminal or scan QR code with Expo Go app
   - **Web**: Press `w` in the terminal (limited audio support)

## Usage Guide

### Creating a Text Note
1. Navigate to the "Notes" tab
2. Tap the blue "+" floating action button
3. Choose "New Note"
4. Enter optional title and note content
5. Tap "Save"

### Recording a Voice Note
1. Navigate to the "Notes" tab
2. Tap the blue "+" floating action button
3. Choose "Record"
4. Tap the microphone button to start recording
5. Tap the stop button to save

### Managing Tasks
1. Navigate to the "Tasks" tab
2. Enter task title and description
3. Tap "Add Task"
4. **Edit**: Tap the pencil icon on any task
5. **Complete**: Tap the circle checkbox
6. **Delete**: Tap the trash icon

### Changing Theme
1. Navigate to the "Settings" tab (rightmost icon)
2. Tap "Toggle Theme"
3. Theme preference is automatically saved

### Viewing Note Details
1. Tap any note card in the Notes list
2. **Text Notes**: View formatted content, edit or delete
3. **Voice Notes**: Play/pause audio, view duration, delete


### Scripts

```bash
# Start development server
npm start

# Start with tunnel (for testing on physical devices)
npm start -- --tunnel

# Start on iOS
npm run ios

# Start on Android
npm run android

# Start on web
npm run web

# Run TypeScript compiler
npm run tsc

# Reset project (clear cache)
npx expo start --clear
```

### Code Style

- **Spacing**: Uses gap, flex, and padding (no margins)
- **Components**: Functional components with TypeScript
- **State Management**: React hooks (useState, useEffect, useContext)
- **File Naming**: kebab-case for files, PascalCase for components

## Storage Details

All data is stored locally using AsyncStorage:

- **Notes**: `@notes` key stores array of note objects
- **Tasks**: `@tasks` key stores array of task objects
- **Theme**: `@theme` key stores 'light' or 'dark'
- **Audio Files**: Persisted by expo-av in app documents directory

Data persists across app restarts and is never sent to external servers.

## Troubleshooting

### Audio recording doesn't work
- Ensure microphone permissions are granted
- Check device settings → App permissions
- Restart the app after granting permissions

### Notes/Tasks not persisting
- Check for TypeScript/runtime errors in console
- Verify AsyncStorage is properly installed
- Try clearing app data and restarting

### Theme not changing
- Ensure ThemeProvider wraps all screens in `app/_layout.tsx`
- Check useTheme hook is imported from contexts
- Verify theme storage is accessible

### Build errors
```bash
# Clear cache and reinstall
rm -rf node_modules
npm install
npx expo start --clear
```

## Future Enhancements

- [ ] Search functionality for notes and tasks
- [ ] Categories/folders for organization
- [ ] Export notes as PDF or text files
- [ ] Reminders and notifications for tasks
- [ ] Cloud backup (optional)
- [ ] Collaboration features
- [ ] Rich text editor

## License

This project is licensed under the MIT License.

---

**Built with ❤️ by ThankGod using React Native and Expo**
