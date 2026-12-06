import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View, ScrollView } from 'react-native';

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

    const unscheduled = schedule?.workouts?.filter((item) => item.day == null) ?? [];
    const scheduledItems = schedule?.workouts?.filter((item) => item.day != null) ?? [];

    const selectedDayIndex = weekDays.findIndex((day) => day.key === selectedDay);
    const selectedDayLabel = weekDays[selectedDayIndex]?.label ?? '';
    const dayItems = scheduledItems.filter((item) => item.day === selectedDayIndex);

    const openWorkout = (workoutId) =>
        navigation.navigate('TimerNavigator', { screen: 'WorkoutDetails', params: { isTimerNav: true, workoutId } });

    const openAddWorkout = () =>
        navigation.navigate('TimerNavigator', { screen: 'AddWorkout' });

    return (
        <Screen>
            <ScrollView>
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
                            />
                        ))
                    )}

                    <DaySelector days={weekDays} selectedKey={selectedDay} onSelect={setSelectedDay} />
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
                            />
                        ))
                    )}
                </View>
            </ScrollView>
        </Screen>
    );
}

const styles = StyleSheet.create({
    content: {
        padding: spacing.lg,
        gap: spacing.lg,
    },
});
