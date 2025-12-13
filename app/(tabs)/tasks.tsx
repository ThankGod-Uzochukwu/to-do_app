// app/(tabs)/tasks.tsx

import AntDesign from '@expo/vector-icons/AntDesign';
import Feather from '@expo/vector-icons/Feather';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useState } from 'react';
import {
    Alert,
    FlatList,
    KeyboardAvoidingView,
    ListRenderItemInfo,
    Modal,
    Platform,
    RefreshControl,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BackgroundWrapper from '../../components/BackgroundWrapper';
import { useTheme } from '../../contexts/ThemeContext';
import { createTask, deleteTask, getAllTasks, Task, toggleTaskCompletion, updateTask } from '../../utils/taskStorage';

export default function Tasks() {
    const { isDark } = useTheme();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    // Load tasks
    const loadTasks = async () => {
        const allTasks = await getAllTasks();
        setTasks(allTasks);
    };

    useFocusEffect(
        React.useCallback(() => {
            loadTasks();
        }, [])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await loadTasks();
        setRefreshing(false);
    };

    // Handle task creation
    const handleCreateTask = async () => {
        const trimmedTitle = title.trim();
        const trimmedDescription = description.trim();

        if (!trimmedTitle) {
            Alert.alert('Validation Error', 'Please enter a task title.');
            return;
        }

        try {
            if (editingTask) {
                // Update existing task
                await updateTask(editingTask.id, {
                    title: trimmedTitle,
                    description: trimmedDescription,
                });
            } else {
                // Create new task
                await createTask({
                    title: trimmedTitle,
                    description: trimmedDescription,
                });
            }
            setTitle('');
            setDescription('');
            setEditingTask(null);
            setModalVisible(false);
            await loadTasks();
        } catch (err) {
            console.error('Failed to save task:', err);
            Alert.alert('Error', 'Failed to save task. Please try again.');
        }
    };

    // Handle edit task
    const handleEditTask = (task: Task) => {
        setEditingTask(task);
        setTitle(task.title);
        setDescription(task.description);
        setModalVisible(true);
    };

    // Reset modal state when closing
    const closeModal = () => {
        setModalVisible(false);
        setEditingTask(null);
        setTitle('');
        setDescription('');
    };

    // Handle task completion toggle
    const handleToggleTask = async (id: string) => {
        try {
            await toggleTaskCompletion(id);
            await loadTasks();
        } catch (err) {
            console.error('Failed to toggle task:', err);
        }
    };

    // Handle task deletion
    const handleDeleteTask = (id: string) => {
        Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await deleteTask(id);
                        await loadTasks();
                    } catch (err) {
                        console.error('Failed to delete task:', err);
                    }
                },
            },
        ]);
    };

    // Render task item
    const renderTask = ({ item }: ListRenderItemInfo<Task>) => (
        <View className={`rounded-2xl overflow-hidden ${isDark ? 'bg-gray-800/80' : 'bg-white/80'} border ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
            <View className="p-4">
                <View className="flex-row items-start gap-3">
                    <TouchableOpacity
                        onPress={() => handleToggleTask(item.id)}
                        className="pt-1"
                        activeOpacity={0.7}
                    >
                        <View className={`w-6 h-6 rounded-full items-center justify-center ${item.completed ? 'bg-green-500' : isDark ? 'border-2 border-gray-500' : 'border-2 border-gray-400'}`}>
                            {item.completed && (
                                <AntDesign name="check" size={16} color="white" />
                            )}
                        </View>
                    </TouchableOpacity>

                    <View className="flex-1 gap-1">
                        <Text
                            className={`text-base font-semibold ${item.completed
                                ? 'line-through text-gray-400'
                                : isDark ? 'text-white' : 'text-gray-900'
                                }`}
                        >
                            {item.title}
                        </Text>
                        {item.description ? (
                            <Text
                                className={`text-sm ${item.completed
                                    ? 'line-through text-gray-500'
                                    : isDark ? 'text-gray-300' : 'text-gray-600'
                                    }`}
                            >
                                {item.description}
                            </Text>
                        ) : null}
                        <Text className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                            {new Date(item.createdAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                            })}
                        </Text>
                    </View>

                    <View className="flex-row gap-2">
                        <TouchableOpacity
                            onPress={() => handleEditTask(item)}
                            className={`p-2 rounded-lg ${isDark ? 'bg-blue-500/20' : 'bg-blue-50'}`}
                            activeOpacity={0.7}
                        >
                            <Feather name="edit-2" size={18} color="#3b82f6" />
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => handleDeleteTask(item.id)}
                            className={`p-2 rounded-lg ${isDark ? 'bg-red-500/20' : 'bg-red-50'}`}
                            activeOpacity={0.7}
                        >
                            <MaterialIcons name="delete-outline" size={20} color="#ef4444" />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </View>
    );

    // Separate completed and incomplete tasks
    const incompleteTasks = tasks.filter(t => !t.completed);
    const completedTasks = tasks.filter(t => t.completed);

    return (
        <BackgroundWrapper>
            <SafeAreaView className="flex-1">
                <View className="flex-1 px-4 pt-4">
                    {/* Header */}
                    <View className="pb-6 gap-2">
                        <View className="flex-row items-center justify-between">
                            <Text className={`text-4xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                My Tasks
                            </Text>
                            <TouchableOpacity
                                onPress={() => setModalVisible(true)}
                                className="bg-blue-600 rounded-full w-14 h-14 items-center justify-center shadow-lg"
                                activeOpacity={0.8}
                            >
                                <AntDesign name="plus" size={28} color="white" />
                            </TouchableOpacity>
                        </View>
                        {tasks.length > 0 && (
                            <View className="flex-row items-center gap-4">
                                <View className={`px-3 py-1 rounded-full ${isDark ? 'bg-blue-500/20' : 'bg-blue-100'}`}>
                                    <Text className={`text-sm font-semibold ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>
                                        {incompleteTasks.length} Active
                                    </Text>
                                </View>
                                <View className={`px-3 py-1 rounded-full ${isDark ? 'bg-green-500/20' : 'bg-green-100'}`}>
                                    <Text className={`text-sm font-semibold ${isDark ? 'text-green-300' : 'text-green-700'}`}>
                                        {completedTasks.length} Done
                                    </Text>
                                </View>
                            </View>
                        )}
                    </View>

                    {/* Empty State */}
                    {tasks.length === 0 ? (
                        <View className="flex-1 items-center justify-center gap-4" style={{ marginTop: -80 }}>
                            <View className={`rounded-full p-6 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
                                <Feather name="check-square" size={64} color={isDark ? '#6b7280' : '#9ca3af'} />
                            </View>
                            <Text className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                No tasks yet
                            </Text>
                            <Text className={`text-base text-center ${isDark ? 'text-gray-400' : 'text-gray-500'} px-8`}>
                                Get started by creating your first task
                            </Text>
                        </View>
                    ) : (
                        /* Task List */
                        <FlatList
                            data={[...incompleteTasks, ...completedTasks]}
                            keyExtractor={item => item.id}
                            renderItem={renderTask}
                            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
                            showsVerticalScrollIndicator={false}
                            refreshControl={
                                <RefreshControl
                                    refreshing={refreshing}
                                    onRefresh={onRefresh}
                                    tintColor={isDark ? '#60a5fa' : '#3b82f6'}
                                />
                            }
                            contentContainerClassName="pb-4"
                        />
                    )}
                </View>

                {/* Add/Edit Task Modal */}
                <Modal
                    animationType="slide"
                    transparent={true}
                    visible={modalVisible}
                    onRequestClose={closeModal}
                >
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                        className="flex-1 justify-end"
                    >
                        <View className="bg-black/50 flex-1" onTouchEnd={closeModal} />
                        <View className={`${isDark ? 'bg-gray-900' : 'bg-white'} rounded-t-3xl p-6 shadow-2xl gap-6`}>
                            <View className="flex-row items-center justify-between">
                                <Text className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                    {editingTask ? 'Edit Task' : 'New Task'}
                                </Text>
                                <TouchableOpacity
                                    onPress={closeModal}
                                    className={`p-2 rounded-full ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}
                                >
                                    <AntDesign name="close" size={20} color={isDark ? '#fff' : '#000'} />
                                </TouchableOpacity>
                            </View>

                            <View className="gap-2">
                                <Text className={`text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                    Title *
                                </Text>
                                <TextInput
                                    className={`border ${isDark ? 'border-gray-700 text-white bg-gray-800' : 'border-gray-300 text-gray-900 bg-gray-50'} rounded-xl px-4 py-3 text-base`}
                                    placeholder="Enter task title"
                                    placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
                                    value={title}
                                    onChangeText={setTitle}
                                    autoFocus={!editingTask}
                                />
                            </View>

                            <View className="gap-2">
                                <Text className={`text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                    Description
                                </Text>
                                <TextInput
                                    className={`border ${isDark ? 'border-gray-700 text-white bg-gray-800' : 'border-gray-300 text-gray-900 bg-gray-50'} rounded-xl px-4 py-3 text-base min-h-24`}
                                    placeholder="Add details (optional)"
                                    placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
                                    value={description}
                                    onChangeText={setDescription}
                                    multiline
                                    numberOfLines={4}
                                    textAlignVertical="top"
                                />
                            </View>

                            <View className="flex-row gap-3">
                                <TouchableOpacity
                                    onPress={closeModal}
                                    className={`flex-1 ${isDark ? 'bg-gray-800' : 'bg-gray-200'} rounded-xl py-4 items-center`}
                                    activeOpacity={0.7}
                                >
                                    <Text className={`text-base font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                        Cancel
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={handleCreateTask}
                                    className="flex-1 bg-blue-600 rounded-xl py-4 items-center shadow-lg"
                                    activeOpacity={0.8}
                                >
                                    <Text className="text-white text-base font-bold">
                                        {editingTask ? 'Save Changes' : 'Create Task'}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </KeyboardAvoidingView>
                </Modal>
            </SafeAreaView>
        </BackgroundWrapper>
    );
}
