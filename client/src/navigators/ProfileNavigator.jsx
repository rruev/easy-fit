import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ProfileScreen from '../screens/ProfileScreen';
import ChangePhotoScreen from '../screens/ChangePhotoScreen';

const Stack = createNativeStackNavigator();

export default function ProfileNavigator() {
    return (
        <Stack.Navigator>
            <Stack.Screen name="Profile" component={ProfileScreen}  />
            <Stack.Screen name="ChangePhoto" component={ChangePhotoScreen} options={{ title: 'Change Photo' }} />
        </Stack.Navigator>
    );
}