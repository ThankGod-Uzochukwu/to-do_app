// utils/noteStorage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTES_KEY = '@notes_storage';

export interface AudioData {
    url: string;
    duration: number;
    format: string;
}

export interface Note {
    _id: string;
    type: 'create' | 'audio' | 'ai';
    title: string;
    content?: string;
    audio?: AudioData;
    tags: string[];
    createdAt: string;
    updatedAt: string;
}

// Get all notes
export const getAllNotes = async (): Promise<Note[]> => {
    try {
        const jsonValue = await AsyncStorage.getItem(NOTES_KEY);
        return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (e) {
        console.error('Error reading notes from AsyncStorage:', e);
        return [];
    }
};

// Get a single note by ID
export const getNoteById = async (id: string): Promise<Note | null> => {
    try {
        const notes = await getAllNotes();
        return notes.find(note => note._id === id) || null;
    } catch (e) {
        console.error('Error getting note by ID:', e);
        return null;
    }
};

// Create a new note
export const createNote = async (noteData: {
    type: 'create' | 'audio' | 'ai';
    title: string;
    content?: string;
    audio?: AudioData;
    tags?: string[];
}): Promise<Note> => {
    try {
        const notes = await getAllNotes();
        const newNote: Note = {
            _id: Date.now().toString(),
            type: noteData.type,
            title: noteData.title,
            content: noteData.content,
            audio: noteData.audio,
            tags: noteData.tags || [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        notes.push(newNote);
        await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(notes));
        return newNote;
    } catch (e) {
        console.error('Error creating note:', e);
        throw e;
    }
};

// Update an existing note
export const updateNote = async (
    id: string,
    updates: {
        type?: 'create' | 'audio' | 'ai';
        title?: string;
        content?: string;
        tags?: string[];
    }
): Promise<Note | null> => {
    try {
        const notes = await getAllNotes();
        const index = notes.findIndex(note => note._id === id);
        if (index === -1) return null;

        notes[index] = {
            ...notes[index],
            ...updates,
            updatedAt: new Date().toISOString(),
        };
        await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(notes));
        return notes[index];
    } catch (e) {
        console.error('Error updating note:', e);
        throw e;
    }
};

// Delete a note
export const deleteNote = async (id: string): Promise<boolean> => {
    try {
        const notes = await getAllNotes();
        const filtered = notes.filter(note => note._id !== id);
        await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(filtered));
        return true;
    } catch (e) {
        console.error('Error deleting note:', e);
        return false;
    }
};

// Clear all notes (for debugging)
export const clearAllNotes = async (): Promise<void> => {
    try {
        await AsyncStorage.removeItem(NOTES_KEY);
    } catch (e) {
        console.error('Error clearing notes:', e);
    }
};
