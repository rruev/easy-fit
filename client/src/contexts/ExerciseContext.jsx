import { createContext, useState, useEffect, useMemo, useCallback } from 'react';

export const ExerciseContext = createContext();

export const ExerciseProvider = ({ children }) => {
    const [exercises, setExercises] = useState([]);

    const addExercise = useCallback(
        (exercise) => setExercises((prev) => [...prev, exercise]),
        []
    );

    const removeExercise = useCallback(
        (exerciseId) => setExercises((prev) => prev.filter((e) => e.id !== exerciseId)),
        []
    );

    const updateExercise = useCallback(
        (updatedExercise) =>
            setExercises((prev) =>
                prev.map((e) => (e.id === updatedExercise.id ? updatedExercise : e))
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