import { View, Pressable, StyleSheet } from 'react-native';
import Icon from '@expo/vector-icons/MaterialIcons';

import Card from './Card';
import AppText from './AppText';

import useSchedule from '../hooks/useSchedule';
import { categoryColors, colors, spacing } from '../theme';

const statusIcons = {
    completed: { name: 'check-circle', color: colors.success },
    notCompleted: { name: 'radio-button-unchecked', color: colors.textMuted },
};

export default function ScheduleItem({ scheduleWorkoutId, workout, status, onPress }) {
    const { schedule, createOrUpdate } = useSchedule();

    const statusIcon = status ? statusIcons.completed : statusIcons.notCompleted;
    const categoryName = workout.category?.name ?? '';
    const stripeColor = workout.category?.color ?? categoryColors[categoryName];

    const removeWorkout = async () => {
        const workouts = schedule?.workouts?.map((workout) => ({
            scheduleWorkoutId: workout.scheduleWorkoutId,
            workoutId: workout.workoutId,
            day: workout.day,
            completed: workout.completed
        }));
        const updatedWorkouts = workouts.filter((w) => w.scheduleWorkoutId !== scheduleWorkoutId);
        await createOrUpdate({ ...schedule, workouts: updatedWorkouts }, schedule?.id);
    };

    const toggleCompleted = async () => {
        const workouts = schedule?.workouts?.map((workout) => ({
            scheduleWorkoutId: workout.scheduleWorkoutId,
            workoutId: workout.workoutId,
            day: workout.day,
            completed: workout.scheduleWorkoutId === scheduleWorkoutId ? !workout.completed : workout.completed
        }));
        await createOrUpdate({ ...schedule, workouts }, schedule?.id);
    };

    return (
        <View style={styles.row}>
            <Card
                onPress={onPress}
                style={[styles.card, status === 'next' && styles.cardNext]}
            >
                <Pressable onPress={removeWorkout} hitSlop={8}>
                    <Icon name="delete" size={24} color={colors.danger} />
                </Pressable>
                <View style={[styles.stripe, { backgroundColor: stripeColor }]} />
                <View style={styles.info}>
                    <AppText variant="subheading">{workout.name}</AppText>
                    <AppText variant="caption" muted>
                        {categoryName} · {workout.duration} min
                    </AppText>
                </View>
                <Pressable onPress={toggleCompleted} hitSlop={8}>
                    <Icon name={statusIcon.name} size={26} color={statusIcon.color} />
                </Pressable>
            </Card>
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },
    card: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: spacing.md,
    },
    cardNext: {
        borderColor: colors.primary,
    },
    stripe: {
        width: 4,
        alignSelf: 'stretch',
        borderRadius: 2,
    },
    info: {
        flex: 1,
        gap: 2,
    },
});
