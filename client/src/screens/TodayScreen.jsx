import { View, StyleSheet, ActivityIndicator } from 'react-native';

import Screen from '../components/Screen';
import AppText from '../components/AppText';
import Card from '../components/Card';
// import ProgressBar from '../components/ProgressBar';
import SectionHeader from '../components/SectionHeader';
import ScheduleItem from '../components/ScheduleItem';

import useSchedule from '../hooks/useSchedule';
import { spacing } from '../theme';

export default function TodayScreen({ navigation }) {
    const { schedule, loading } = useSchedule();

    const today = new Date().toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    });
    const todayIndex = (new Date().getDay() + 6) % 7;
    const todayWorkouts = schedule?.workouts?.filter((item) => item.day === todayIndex) ?? [];

    const openWorkout = (workoutId) =>
        navigation.navigate('TimerNavigator', { screen: 'WorkoutDetails', params: { isTimerNav: true, workoutId } });

    return (
        <Screen scroll onRefresh={null}>
            <View style={styles.header}>
                <AppText variant="caption" muted>{today.toUpperCase()}</AppText>
                <AppText variant="title">Welcome to Easy Fit!</AppText>
            </View>

            {/* <Card style={styles.goal}>
                <ProgressBar
                    label="Daily goal"
                    valueLabel={`${today.completed} of ${today.total} workouts`}
                    progress={today.completed / today.total}
                />
            </Card> */}

            <SectionHeader title="Today's schedule" />
            {loading ? (
                <ActivityIndicator size="large" color="#0000ff" />
            ) : todayWorkouts.length === 0 ? (
                <Card>
                    <AppText muted>No workouts scheduled for today.</AppText>
                </Card>
            ) : (
                todayWorkouts.map((item) => (
                    <ScheduleItem
                        key={item.scheduleWorkoutId}
                        scheduleWorkoutId={item.scheduleWorkoutId}
                        workout={item.workout}
                        status={item.completed}
                        onPress={() => openWorkout(item.workout.id)}
                    />
                ))
            )}
        </Screen>
    );
}

const styles = StyleSheet.create({
    header: {
        gap: spacing.xs,
    },
    goal: {
        gap: spacing.md,
    },
});
