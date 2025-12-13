// utils/taskStorage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

const TASKS_KEY = '@tasks_storage';

export interface Task {
    id: string;
    title: string;
    description: string;
    completed: boolean;
    createdAt: string;
    updatedAt: string;
}

// Get all tasks
export const getAllTasks = async (): Promise<Task[]> => {
    try {
        const jsonValue = await AsyncStorage.getItem(TASKS_KEY);
        return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (e) {
        console.error('Error reading tasks from AsyncStorage:', e);
        return [];
    }
};

// Create a new task
export const createTask = async (taskData: {
    title: string;
    description: string;
}): Promise<Task> => {
    try {
        const tasks = await getAllTasks();
        const newTask: Task = {
            id: Date.now().toString(),
            title: taskData.title,
            description: taskData.description,
            completed: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        tasks.push(newTask);
        await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
        return newTask;
    } catch (e) {
        console.error('Error creating task:', e);
        throw e;
    }
};

// Update a task
export const updateTask = async (
    id: string,
    updates: {
        title?: string;
        description?: string;
        completed?: boolean;
    }
): Promise<Task | null> => {
    try {
        const tasks = await getAllTasks();
        const index = tasks.findIndex(task => task.id === id);
        if (index === -1) return null;

        tasks[index] = {
            ...tasks[index],
            ...updates,
            updatedAt: new Date().toISOString(),
        };
        await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
        return tasks[index];
    } catch (e) {
        console.error('Error updating task:', e);
        throw e;
    }
};

// Delete a task
export const deleteTask = async (id: string): Promise<boolean> => {
    try {
        const tasks = await getAllTasks();
        const filtered = tasks.filter(task => task.id !== id);
        await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(filtered));
        return true;
    } catch (e) {
        console.error('Error deleting task:', e);
        return false;
    }
};

// Toggle task completion
export const toggleTaskCompletion = async (id: string): Promise<Task | null> => {
    try {
        const tasks = await getAllTasks();
        const task = tasks.find(t => t.id === id);
        if (!task) return null;

        return await updateTask(id, { completed: !task.completed });
    } catch (e) {
        console.error('Error toggling task completion:', e);
        throw e;
    }
};
