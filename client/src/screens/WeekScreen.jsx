import { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue } from 'react-native-reanimated';

import Screen from '../components/Screen';
import AppText from '../components/AppText';
import DaySelector from '../components/DaySelector';
import SectionHeader from '../components/SectionHeader';
import ScheduleItem from '../components/ScheduleItem';
import Card from '../components/Card';

import useSchedule from '../hooks/useSchedule';
import { weekDays } from '../data/mockData';
import { categoryColors, colors, spacing } from '../theme';

const MAX_DOTS = 4;

export default function WeekScreen({ navigation }) {
    const { schedule, setSchedule, createOrUpdate, loading } = useSchedule();
    const [selectedDay, setSelectedDay] = useState('sat');

    const hoverDay = useSharedValue(-1);
    const dayRects = useSharedValue([]);
    const dragActive = useSharedValue(false);
    const chipRefs = useRef([]);

    // The drag handlers must keep the same identity across renders: re-creating the gesture
    // callbacks while a drag is active makes Gesture Handler drop its events
    const latest = useRef({});
    latest.current = { schedule, setSchedule, createOrUpdate };

    const scrollProps = useAnimatedProps(() => ({ scrollEnabled: !dragActive.value }));

    const unscheduled = schedule?.workouts?.filter((item) => item.day == null) ?? [];
    const scheduledItems = schedule?.workouts?.filter((item) => item.day != null) ?? [];

    const selectedDayIndex = weekDays.findIndex((day) => day.key === selectedDay);
    const selectedDayLabel = weekDays[selectedDayIndex]?.label ?? '';
    const dayItems = scheduledItems.filter((item) => item.day === selectedDayIndex);

    const markers = weekDays.map((_, index) =>
        scheduledItems
            .filter((item) => item.day === index)
            .map((item) => item.workout.category?.color ?? categoryColors[item.workout.category?.name])
            .slice(0, MAX_DOTS)
    );

    const openWorkout = (workoutId) =>
        navigation.navigate('TimerNavigator', { screen: 'WorkoutDetails', params: { isTimerNav: true, workoutId } });

    const openAddWorkout = () =>
        navigation.navigate('TimerNavigator', { screen: 'AddWorkout' });

    const drag = useMemo(() => {
        // Day chips are measured in window coordinates when a drag starts, so scrolling can't make them stale
        const onStart = () => {
            const rects = [];
            let measured = 0;
            chipRefs.current.forEach((chip, index) => {
                chip?.measureInWindow((x, y, w, h) => {
                    rects[index] = { x, y, w, h };
                    measured += 1;
                    if (measured === weekDays.length) dayRects.value = rects;
                });
            });
        };

        const onDrop = async (scheduleWorkoutId, dayIndex) => {
            const { schedule, setSchedule, createOrUpdate } = latest.current;
            const item = schedule?.workouts?.find((w) => w.scheduleWorkoutId === scheduleWorkoutId);
            if (!item || item.day === dayIndex) return;

            const workouts = schedule.workouts.map((w) => ({
                scheduleWorkoutId: w.scheduleWorkoutId,
                workoutId: w.workoutId,
                day: w.scheduleWorkoutId === scheduleWorkoutId ? dayIndex : w.day,
                completed: w.completed,
            }));

            // update locally first so the card moves immediately
            setSchedule({
                ...schedule,
                workouts: schedule.workouts.map((w) =>
                    w.scheduleWorkoutId === scheduleWorkoutId ? { ...w, day: dayIndex } : w
                ),
            });
            setSelectedDay(weekDays[dayIndex].key);
            await createOrUpdate({ ...schedule, workouts }, schedule.id);
        };

        return { dayRects, hoverDay, dragActive, onStart, onDrop };
    }, [dayRects, hoverDay, dragActive]);

    return (
        <Screen>
            <Animated.ScrollView animatedProps={scrollProps}>
                <View style={styles.content}>
                    <SectionHeader title="Unscheduled" actionLabel="Add" onActionPress={openAddWorkout} />
                    {loading && <ActivityIndicator size="small" color={colors.primary} />}
                    {!loading && unscheduled.length === 0 ? (
                        <Card>
                            <AppText muted>All your workouts are scheduled.</AppText>
                        </Card>
                    ) : (
                        unscheduled.map((workout) => (
                            <ScheduleItem
                                key={workout.scheduleWorkoutId}
                                scheduleWorkoutId={workout.scheduleWorkoutId}
                                workout={workout.workout}
                                status={workout.completed}
                                onPress={() => openWorkout(workout.workout.id)}
                                drag={drag}
                            />
                        ))
                    )}

                    <DaySelector
                        days={weekDays}
                        selectedKey={selectedDay}
                        onSelect={setSelectedDay}
                        hoverDay={hoverDay}
                        chipRefs={chipRefs}
                        markers={markers}
                    />
                </View>

                <View style={styles.content}>
                    <SectionHeader title={selectedDayLabel} />
                    {dayItems.length === 0 ? (
                        <Card>
                            <AppText muted>Nothing scheduled. Enjoy your rest day!</AppText>
                        </Card>
                    ) : (
                        dayItems.map((item) => (
                            <ScheduleItem
                                key={item.scheduleWorkoutId ?? item.workout.id}
                                scheduleWorkoutId={item.scheduleWorkoutId}
                                workout={item.workout}
                                status={item.completed}
                                onPress={() => openWorkout(item.workout.id)}
                                drag={drag}
                            />
                        ))
                    )}
                </View>
            </Animated.ScrollView>
        </Screen>
    );
}

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },
    content: {
        padding: spacing.lg,
        gap: spacing.lg,
    },
});
