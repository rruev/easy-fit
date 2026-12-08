import { View, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useState } from 'react';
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

const DROP_PADDING = 24;

// drag (optional) enables long-press drag and drop between the lists of the week screen and reordering
// inside a list. zone is the index of the list this item is rendered in. drag must be a stable object:
// { zones, hoverZone, insertIndex, indicatorY, dragSource, dragActive (shared values),
//   onStart(), onDrop(scheduleWorkoutId, zone, insertIndex) }
// zones holds one { x, y, w, h, items: [{ id, y, h }] } per list in window coordinates, with the item
// positions relative to their list.
export default function ScheduleItem({ scheduleWorkoutId, workout, status, onPress, drag, zone, onLayout, gap = spacing.lg }) {
    const { schedule, createOrUpdate } = useSchedule();
    const [loading, setLoading] = useState(false);
    const [removeLoading, setRemoveLoading] = useState(false);

    const translateX = useSharedValue(0);
    const translateY = useSharedValue(0);
    const dragging = useSharedValue(false);

    const dropped = useSharedValue(false);

    const zones = drag?.zones;
    const hoverZone = drag?.hoverZone;
    const insertIndex = drag?.insertIndex;
    const indicatorY = drag?.indicatorY;
    const dragSource = drag?.dragSource;
    const dragActive = drag?.dragActive;
    const onStart = drag?.onStart ?? noop;
    const onDrop = drag?.onDrop ?? noop;

    const pan = usePanGesture({
        enabled: !!drag,
        activateAfterLongPress: 250,
        onActivate: () => {
            dragging.value = true;
            dropped.value = false;
            dragActive.value = true;
            dragSource.value = zone;
            scheduleOnRN(onStart);
        },
        onUpdate: (e) => {
            translateX.value = e.translationX;
            translateY.value = e.translationY;

            const lists = zones.value;
            let hovered = -1;
            for (let i = 0; i < lists.length; i++) {
                const z = lists[i];
                if (e.absoluteX >= z.x - DROP_PADDING && e.absoluteX <= z.x + z.w + DROP_PADDING
                    && e.absoluteY >= z.y - DROP_PADDING && e.absoluteY <= z.y + z.h + DROP_PADDING) {
                    hovered = i;
                    break;
                }
            }
            hoverZone.value = hovered;
            if (hovered < 0) return;

            // the insert position is decided against the other items of the hovered list
            const z = lists[hovered];
            const others = z.items.filter((item) => item.id !== scheduleWorkoutId);
            const relativeY = e.absoluteY - z.y;
            let index = 0;
            while (index < others.length && relativeY > others[index].y + others[index].h / 2) index++;
            insertIndex.value = index;

            if (others.length === 0) {
                indicatorY.value = -1;
            } else if (index < others.length) {
                indicatorY.value = others[index].y - gap / 2;
            } else {
                indicatorY.value = others[index - 1].y + others[index - 1].h + gap / 2;
            }
        },
        onDeactivate: () => {
            if (hoverZone.value >= 0) {
                dropped.value = true;
                scheduleOnRN(onDrop, scheduleWorkoutId, hoverZone.value, insertIndex.value);
            }
        },
        onFinalize: () => {
            dragging.value = false;
            if (dragActive) dragActive.value = false;
            if (hoverZone) hoverZone.value = -1;
            // a dropped card has already moved to its new place, so it must not animate back
            translateX.value = dropped.value ? 0 : withSpring(0);
            translateY.value = dropped.value ? 0 : withSpring(0);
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
        setRemoveLoading(true);
        const workouts = schedule?.workouts?.map((workout) => ({
            scheduleWorkoutId: workout.scheduleWorkoutId,
            workoutId: workout.workoutId,
            day: workout.day,
            completed: workout.completed
        }));
        const updatedWorkouts = workouts.filter((w) => w.scheduleWorkoutId !== scheduleWorkoutId);
        await createOrUpdate({ ...schedule, workouts: updatedWorkouts }, schedule?.id);
        setRemoveLoading(false);
    };

    const toggleCompleted = async () => {
        setLoading(true);
        const workouts = schedule?.workouts?.map((workout) => ({
            scheduleWorkoutId: workout.scheduleWorkoutId,
            workoutId: workout.workoutId,
            day: workout.day,
            completed: workout.scheduleWorkoutId === scheduleWorkoutId ? !workout.completed : workout.completed
        }));
        await createOrUpdate({ ...schedule, workouts }, schedule?.id);
        setLoading(false);
    };

    return (
        <GestureDetector gesture={pan}>
            <Animated.View style={[styles.row, animatedStyle]} onLayout={onLayout}>
                <Card
                    onPress={onPress}
                    style={[styles.card, status === 'next' && styles.cardNext]}
                >
                    <Pressable onPress={removeWorkout} hitSlop={8}>
                        {removeLoading ? (
                            <ActivityIndicator size="small" color={colors.danger} />
                        ) : (
                            <Icon name="delete" size={24} color={colors.danger} />
                        )}
                    </Pressable>
                    <View style={[styles.stripe, { backgroundColor: stripeColor }]} />
                    <View style={styles.info}>
                        <AppText variant="subheading">{workout.name}</AppText>
                        <AppText variant="caption" muted>
                            {categoryName} · {workout.duration} min
                        </AppText>
                    </View>
                    <Pressable onPress={toggleCompleted} hitSlop={8}>
                        {loading ? (
                            <ActivityIndicator size="small" color={statusIcon.color} />
                        ) : (
                            <Icon name={statusIcon.name} size={26} color={statusIcon.color} />
                        )}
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
