import { useContext } from 'react';
import { ExerciseContext } from '../contexts/ExerciseContext';

export default function useExercises() {
    return useContext(ExerciseContext);
};