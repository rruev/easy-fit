import { StyleSheet, View, ActivityIndicator } from 'react-native';

import Screen from '../components/Screen';
import AppText from '../components/AppText';
import Card from '../components/Card';

import useItem from '../hooks/useItem';
import { exerciseService } from '../services';

import { exerciseCategoryColors, spacing, colors } from '../theme';

export default function SelectWorkoutExerciseScreen({ navigation }) {
    const { items, loading } = useItem(exerciseService);
    const exercises = items?.exercises?.map(exercise => ({
        exerciseId: exercise.id,
        name: exercise.name,
        position: exercise.position,
        sets: exercise.sets,
        target: exercise.target,
        targetType: exercise.targetType,
        rest: exercise.restSeconds
    }));

    if (loading) {
        return (
            <Screen scroll edges={['left', 'right', 'bottom']}>
                <ActivityIndicator size="small" color={colors.primary} />
            </Screen>
        );
    }

    return (
        <Screen scroll edges={['left', 'right', 'bottom']}>
            <AppText muted>Select an exercise to configure it for this workout.</AppText>
            <View style={styles.list}>
                {items?.exercises?.map((exercise) => (
                    <Card
                        key={exercise.id}
                        onPress={() => navigation.navigate('WorkoutExerciseForm', { exercise: exercises.find(e => e.exerciseId === exercise.id), mode: 'add' })}
                        style={styles.item}
                    >
                        <AppText variant="subheading">{exercise.name}</AppText>
                        <AppText variant="caption" color={exercise.category.color}>
                            {exercise.category.name.toUpperCase()}
                        </AppText>
                    </Card>
                ))}
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    list: {
        gap: spacing.md,
    },
    item: {
        gap: spacing.xs,
    },
});
