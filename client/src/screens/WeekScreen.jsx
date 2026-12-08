import { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, RefreshControl } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import Screen from '../components/Screen';
import AppText from '../components/AppText';
import DaySelector from '../components/DaySelector';
import SectionHeader from '../components/SectionHeader';
import ScheduleItem from '../components/ScheduleItem';
import Card from '../components/Card';
import DropZone from '../components/DropZone';

import useSchedule from '../hooks/useSchedule';
import { weekDays } from '../data/mockData';
import { categoryColors, colors, spacing } from '../theme';

const MAX_DOTS = 4;

// Drop zone indexes: the unscheduled list and the list of the selected day
const UNSCHEDULED_ZONE = 0;
const DAY_ZONE = 1;

export default function WeekScreen({ navigation }) {
    const { schedule, setSchedule, createOrUpdate, loading, fetchSchedule } = useSchedule();
    const [selectedDay, setSelectedDay] = useState('sat');

    const zones = useSharedValue([]);
    const hoverZone = useSharedValue(-1);
    const insertIndex = useSharedValue(0);
    const indicatorY = useSharedValue(-1);
    const dragSource = useSharedValue(-1);
    const dragActive = useSharedValue(false);
    const zoneRefs = useRef([]);
    const itemLayouts = useRef({});

    // The drag handlers must keep the same identity across renders: re-creating the gesture
    // callbacks while a drag is active makes Gesture Handler drop its events
    const latest = useRef({});
    const scrollProps = useAnimatedProps(() => ({ scrollEnabled: !dragActive.value }));

    // The section a card is dragged from has to be drawn above the other one, or the card would slip under it
    const unscheduledSectionStyle = useAnimatedStyle(() => ({ zIndex: dragSource.value === UNSCHEDULED_ZONE ? 10 : 0 }));
    const daySectionStyle = useAnimatedStyle(() => ({ zIndex: dragSource.value === DAY_ZONE ? 10 : 0 }));

    const unscheduled = schedule?.workouts?.filter((item) => item.day == null) ?? [];
    const scheduledItems = schedule?.workouts?.filter((item) => item.day != null) ?? [];

    const selectedDayIndex = weekDays.findIndex((day) => day.key === selectedDay);
    const selectedDayLabel = weekDays[selectedDayIndex]?.label ?? '';
    const dayItems = scheduledItems.filter((item) => item.day === selectedDayIndex);

    latest.current = { schedule, setSchedule, createOrUpdate, unscheduled, dayItems, selectedDayIndex };

    const trackLayout = (id) => (event) => {
        const { y, height } = event.nativeEvent.layout;
        itemLayouts.current[id] = { y, h: height };
    };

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
        // The lists are measured in window coordinates when a drag starts (scrolling is locked while dragging).
        // Item positions are relative to their list, so they only need the layout reported by each item.
        const onStart = () => {
            const { unscheduled, dayItems } = latest.current;
            const lists = [unscheduled, dayItems];
            const rects = [];
            let measured = 0;

            zones.value = [];
            zoneRefs.current.forEach((zone, index) => {
                zone?.measureInWindow((x, y, w, h) => {
                    const items = lists[index]
                        .map((item) => ({ id: item.scheduleWorkoutId, ...itemLayouts.current[item.scheduleWorkoutId] }))
                        .filter((item) => item.h !== undefined);
                    rects[index] = { x, y, w, h, items };
                    measured += 1;
                    if (measured === lists.length) zones.value = rects;
                });
            });
        };

        const onDrop = async (scheduleWorkoutId, zone, index) => {
            const { schedule, setSchedule, createOrUpdate, selectedDayIndex } = latest.current;
            const item = schedule?.workouts?.find((w) => w.scheduleWorkoutId === scheduleWorkoutId);
            if (!item) return;

            const targetDay = zone === UNSCHEDULED_ZONE ? null : selectedDayIndex;
            const dayChanged = (item.day ?? null) !== targetDay;

            // place the item before the workout currently at the drop position, or after the last one of the list
            const others = schedule.workouts.filter((w) => w !== item);
            const targetList = others.filter((w) => (w.day ?? null) === targetDay);
            let position = others.length;
            if (index < targetList.length) {
                position = others.indexOf(targetList[index]);
            } else if (targetList.length > 0) {
                position = others.indexOf(targetList[targetList.length - 1]) + 1;
            }
            const reordered = [...others.slice(0, position), { ...item, day: targetDay }, ...others.slice(position)];

            // the order is only visual: it isn't saved, so a refresh brings back the order of the backend
            setSchedule({ ...schedule, workouts: reordered });
            if (!dayChanged) return;

            const workouts = reordered.map((w) => ({
                scheduleWorkoutId: w.scheduleWorkoutId,
                workoutId: w.workoutId,
                day: w.day,
                completed: w.completed,
            }));
            await createOrUpdate({ ...schedule, workouts }, schedule.id);
        };

        return { zones, hoverZone, insertIndex, indicatorY, dragSource, dragActive, onStart, onDrop };
    }, [zones, hoverZone, insertIndex, indicatorY, dragSource, dragActive]);

    const onRefresh = async () => await fetchSchedule();

    return (
        <Screen>
            <Animated.ScrollView animatedProps={scrollProps} refreshControl={<RefreshControl refreshing={loading} onRefresh={onRefresh} />}>
                <Animated.View style={[styles.content, unscheduledSectionStyle]}>
                    <SectionHeader title="Unscheduled" actionLabel="Add" onActionPress={openAddWorkout} />
                    <DropZone
                        index={UNSCHEDULED_ZONE}
                        drag={drag}
                        zoneRef={(el) => { zoneRefs.current[UNSCHEDULED_ZONE] = el; }}
                    >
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
                                    zone={UNSCHEDULED_ZONE}
                                    onLayout={trackLayout(workout.scheduleWorkoutId)}
                                />
                            ))
                        )}
                    </DropZone>

                    <DaySelector
                        days={weekDays}
                        selectedKey={selectedDay}
                        onSelect={setSelectedDay}
                        markers={markers}
                    />
                </Animated.View>

                <Animated.View style={[styles.content, daySectionStyle]}>
                    <SectionHeader title={selectedDayLabel} />
                    <DropZone
                        index={DAY_ZONE}
                        drag={drag}
                        zoneRef={(el) => { zoneRefs.current[DAY_ZONE] = el; }}
                    >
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
                                    zone={DAY_ZONE}
                                    onLayout={trackLayout(item.scheduleWorkoutId)}
                                />
                            ))
                        )}
                    </DropZone>
                </Animated.View>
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
