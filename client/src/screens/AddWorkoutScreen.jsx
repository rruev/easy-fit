import { FlatList, StyleSheet, View, Pressable, ActivityIndicator } from 'react-native';
import { useCallback, useState } from 'react';
import Icon from '@expo/vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';

import Screen from '../components/Screen';
import AppText from '../components/AppText';
import WorkoutCard from '../components/WorkoutCard';

import { workoutService } from '../services';
import useItem from '../hooks/useItem';
import useSchedule from '../hooks/useSchedule';

import { colors, radius, spacing } from '../theme';

export default function AddWorkoutScreen({ navigation }) {
    const { items: workouts, loading, fetchItems } = useItem(workoutService);
    const { schedule, createOrUpdate, loading: scheduleLoading } = useSchedule();

    const [addId, setAddId] = useState(null);

    useFocusEffect(
        useCallback(() => {
            fetchItems();
        }, [])
    );

    const handleAddWorkout = async (workoutId) => {
        const workouts = schedule?.workouts?.map((workout) => ({
            workoutId: workout.workoutId,
            day: workout.day,
            completed: workout.completed
        }));
        const updatedSchedule = { name: schedule.name, workouts: [...workouts, { workoutId }] };
        await createOrUpdate(updatedSchedule, schedule?.id);
        navigation.goBack();
    }

    return (
        <Screen>
            <FlatList
                data={workouts}
                keyExtractor={(workout) => workout.id}
                contentContainerStyle={styles.content}
                renderItem={({ item }) => (
                    <View style={styles.item}>
                        <WorkoutCard workout={item} details={false} />
                        <Pressable
                            style={styles.addButton}
                            onPress={() => { setAddId(item.id); handleAddWorkout(item.id); }}
                            disabled={scheduleLoading || !schedule}
                        >
                            {(scheduleLoading || !schedule) && addId === item.id ? (
                                <ActivityIndicator size="small" color={colors.onPrimary} />
                            ) : (
                                <>
                                    <Icon name="add" size={18} color={colors.onPrimary} />
                                    <AppText variant="caption" color={colors.onPrimary}>Add</AppText>
                                </>
                            )}
                        </Pressable>
                    </View>
                )}
                ListEmptyComponent={
                    loading ? (
                        <ActivityIndicator size="small" color={colors.primary} />
                    ) : (
                        <AppText muted>No workouts yet.</AppText>
                    )
                }
            />
        </Screen>
    );
}

const styles = StyleSheet.create({
    content: {
        padding: spacing.lg,
        gap: spacing.lg,
    },
    item: {
        position: 'relative',
    },
    addButton: {
        position: 'absolute',
        right: spacing.md,
        bottom: spacing.md,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.md,
        borderRadius: radius.pill,
        backgroundColor: colors.primary,
    },
});
