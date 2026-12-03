import { createNativeStackNavigator } from '@react-navigation/native-stack';

import WorkoutDetailsScreen from '../screens/WorkoutDetailsScreen';
import TimerScreen from '../screens/TimerScreen';
import AddWorkoutScreen from '../screens/AddWorkoutScreen';

const Stack = createNativeStackNavigator();

export default function TimerNavigator() {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="WorkoutDetails"
                component={WorkoutDetailsScreen}
                options={{ title: 'Workout Details' }}
            />
            <Stack.Screen
                name="Timer"
                component={TimerScreen}
                options={{ title: 'Timer' }}
            />
            <Stack.Screen
                name="AddWorkout"
                component={AddWorkoutScreen}
                options={{ title: 'Add Workout' }}
            />
        </Stack.Navigator>
    );
}