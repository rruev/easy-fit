import { useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

import Screen from '../components/Screen';
import AppText from '../components/AppText';
import DaySelector from '../components/DaySelector';
import SectionHeader from '../components/SectionHeader';
import ScheduleItem from '../components/ScheduleItem';
import Card from '../components/Card';

import useSchedule from '../hooks/useSchedule';
import { weekDays } from '../data/mockData';
import { colors, spacing } from '../theme';

export default function WeekScreen({ navigation }) {
    const { schedule, loading } = useSchedule();
    const [selectedDay, setSelectedDay] = useState('sat');

    const scrollRef = useRef(null);
    const dayOffsets = useRef({});

    const unscheduled = schedule?.workouts?.filter((item) => item.day == null) ?? [];
    const scheduledItems = schedule?.workouts?.filter((item) => item.day != null) ?? [];

    const openWorkout = (workoutId) =>
        navigation.navigate('TimerNavigator', { screen: 'WorkoutDetails', params: { isTimerNav: true, workoutId } });

    const openAddWorkout = () =>
        navigation.navigate('TimerNavigator', { screen: 'AddWorkout' });

    const handleSelectDay = (dayKey) => {
        setSelectedDay(dayKey);
        scrollRef.current?.scrollTo({ y: dayOffsets.current[dayKey] ?? 0, animated: true });
    };

    return (
        <Screen>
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
                            key={workout.id}
                            workout={workout.workout}
                            status={workout.completed}
                            onPress={() => openWorkout(workout.workout.id)}
                        />
                    ))
                )}

                <DaySelector days={weekDays} selectedKey={selectedDay} onSelect={handleSelectDay} />
            </View>

            <ScrollView
                ref={scrollRef}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                {weekDays.map((day, index) => {
                    const dayItems = scheduledItems.filter((item) => item.day === index);

                    return (
                        <View
                            key={day.key}
                            style={styles.section}
                            onLayout={(event) => {
                                dayOffsets.current[day.key] = event.nativeEvent.layout.y;
                            }}
                        >
                            <SectionHeader title={day.label} />
                            {dayItems.length === 0 ? (
                                <Card>
                                    <AppText muted>Nothing scheduled. Enjoy your rest day!</AppText>
                                </Card>
                            ) : (
                                dayItems.map((item) => (
                                    <ScheduleItem
                                        key={item.workout.id}
                                        workout={item.workout}
                                        status={item.completed}
                                        onPress={() => openWorkout(item.workout.id)}
                                    />
                                ))
                            )}
                        </View>
                    );
                })}
            </ScrollView>
        </Screen>
    );
}

const styles = StyleSheet.create({
    content: {
        padding: spacing.lg,
        gap: spacing.lg,
    },
    section: {
        gap: spacing.lg,
    },
});
