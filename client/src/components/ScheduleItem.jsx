import { View, Pressable, StyleSheet } from 'react-native';
import Icon from '@expo/vector-icons/MaterialIcons';

import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import Card from './Card';
import AppText from './AppText';

import useSchedule from '../hooks/useSchedule';
import { categoryColors, colors, spacing } from '../theme';

const statusIcons = {
    completed: { name: 'check-circle', color: colors.success },
    notCompleted: { name: 'radio-button-unchecked', color: colors.textMuted },
};

const noop = () => {};

// drag (optional) enables long-press drag and drop onto the day chips. It must be a stable object:
// { dayRects, hoverDay, dragActive (shared values), onStart(), onDrop(scheduleWorkoutId, dayIndex) }
export default function ScheduleItem({ scheduleWorkoutId, workout, status, onPress, drag }) {
    const { schedule, createOrUpdate } = useSchedule();

    const translateX = useSharedValue(0);
    const translateY = useSharedValue(0);
    const dragging = useSharedValue(false);

    const dayRects = drag?.dayRects;
    const hoverDay = drag?.hoverDay;
    const dragActive = drag?.dragActive;
    const onStart = drag?.onStart ?? noop;
    const onDrop = drag?.onDrop ?? noop;

    const pan = usePanGesture({
        enabled: !!drag,
        activateAfterLongPress: 250,
        onActivate: () => {
            dragging.value = true;
            dragActive.value = true;
            scheduleOnRN(onStart);
        },
        onUpdate: (e) => {
            translateX.value = e.translationX;
            translateY.value = e.translationY;
            hoverDay.value = dayRects.value.findIndex(
                (r) => r && e.absoluteX >= r.x && e.absoluteX <= r.x + r.w
                    && e.absoluteY >= r.y && e.absoluteY <= r.y + r.h
            );
        },
        onDeactivate: () => {
            if (hoverDay.value >= 0) {
                scheduleOnRN(onDrop, scheduleWorkoutId, hoverDay.value);
            }
        },
        onFinalize: () => {
            dragging.value = false;
            if (dragActive) dragActive.value = false;
            if (hoverDay) hoverDay.value = -1;
            translateX.value = withSpring(0);
            translateY.value = withSpring(0);
        },
    });

    const animatedStyle = useAnimatedStyle(() => ({
        zIndex: dragging.value ? 100 : 0,
        opacity: withSpring(dragging.value ? 0.9 : 1),
        transform: [
            { translateX: translateX.value },
            { translateY: translateY.value },
            { scale: withSpring(dragging.value ? 1.04 : 1) },
        ],
    }));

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
        <GestureDetector gesture={pan}>
            <Animated.View style={[styles.row, animatedStyle]}>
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
            </Animated.View>
        </GestureDetector>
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
