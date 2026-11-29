import { createContext, useState, useMemo, useCallback } from 'react';

export const ExerciseContext = createContext();

export const ExerciseProvider = ({ children }) => {
    const [exercises, setExercises] = useState([]);

    const addExercise = useCallback(
        (exercise) => setExercises((prev) =>
            prev.some((e) => e.exerciseId === exercise.exerciseId) ? prev : [...prev, exercise]),
    );

    const removeExercise = useCallback(
        (exerciseId) => setExercises((prev) => prev.filter((e) => e.exerciseId !== exerciseId)),
        []
    );

    const updateExercise = useCallback(
        (updatedExercise) =>
            setExercises((prev) =>
                prev.map((e) => (e.exerciseId === updatedExercise.exerciseId ? updatedExercise : e))
            ),
        []
    );

    const replaceExercises = useCallback(
        (newExercises) => setExercises(newExercises),
        []
    );

    const value = useMemo(() => ({
        exercises,
        setExercises,
        addExercise,
        removeExercise,
        updateExercise,
        replaceExercises
    }), [exercises, addExercise, removeExercise, updateExercise, replaceExercises]);

    return (
        <ExerciseContext.Provider value={value}>
            {children}
        </ExerciseContext.Provider>
    );
};