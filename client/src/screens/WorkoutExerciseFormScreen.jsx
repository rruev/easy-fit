import { StyleSheet, View } from 'react-native';

import Screen from '../components/Screen';
import AppText from '../components/AppText';
import { useEffect, useState } from 'react';
import TextField from '../components/TextField';
import Button from '../components/Button';
import { spacing } from '../theme';

import useExercises from '../hooks/useExercises';

export default function WorkoutExerciseFormScreen({ route, navigation }) {
    const { exercise, mode } = route.params;
    const { addExercise, updateExercise, removeExercise } = useExercises();
    const reps = exercise.target?.match(/^\s*(\d+)\s*reps?\s*$/i)?.[1] ?? '';

    const [sets, setSets] = useState(exercise.sets != null ? String(exercise.sets) : '');
    const [repsValue, setRepsValue] = useState(reps);
    const [rest, setRest] = useState(exercise.rest != null ? String(exercise.rest) : '');

    useEffect(() => {
        setSets(exercise.sets != null ? String(exercise.sets) : '');
        setRepsValue(reps);
        setRest(exercise.rest != null ? String(exercise.rest) : '');
    }, [exercise]);

    return (
        <Screen scroll edges={['left', 'right', 'bottom']}>
            <View style={styles.heading}>
                <AppText variant="heading">{exercise.name}</AppText>
                <AppText muted>Configure this exercise for your workout.</AppText>
            </View>

            <TextField
                label="Sets"
                keyboardType="numeric"
                placeholder="e.g. 3"
                value={sets}
                onChangeText={setSets}
            />
            <TextField
                label="Reps"
                keyboardType="numeric"
                placeholder="e.g. 10"
                value={repsValue}
                onChangeText={setRepsValue}
            />
            <TextField
                label="Rest (seconds)"
                keyboardType="numeric"
                placeholder="e.g. 60"
                value={rest}
                onChangeText={setRest}
            />

            <Button
                title={mode === 'edit' ? 'Save changes' : 'Add exercise'}
                icon="check"
                onPress={() => {
                    if (mode === 'edit') {
                        updateExercise({ ...exercise, sets: Number(sets), target: Number(repsValue), rest: Number(rest), targetType: 'reps' });
                        navigation.goBack();
                    } else {
                        addExercise({ ...exercise, sets: Number(sets), target: Number(repsValue), rest: Number(rest), targetType: 'reps' });
                        navigation.pop(2);
                    };
                }}
            />
            {mode === 'edit' && (
                <Button
                    title="Remove from workout"
                    variant="danger"
                    icon="delete-outline"
                    onPress={() => {
                        removeExercise(exercise.exerciseId);
                        navigation.pop(2);
                    }}
                />
            )}
        </Screen>
    );
}

const styles = StyleSheet.create({
    heading: {
        gap: spacing.sm,
    },
});
