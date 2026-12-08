import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { colors, navigationTheme } from './theme';
import { UserProvider } from './contexts/UserContext';
import { useUser } from './hooks/useUser';

import RootNavigator from './navigators/RootNavigator';
import AuthNavigator from './navigators/AuthNavigator';

function Navigation() {
    const { user, initializing } = useUser();

    // Don't render any screen until the stored session has been restored (or rejected).
    if (initializing) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <NavigationContainer theme={navigationTheme}>
            {user ? <RootNavigator /> : <AuthNavigator />}
        </NavigationContainer>
    );
}

export default function App() {
    useEffect(() => {
        SystemUI.setBackgroundColorAsync(colors.background);
    }, []);

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <StatusBar style="light" />
            <UserProvider>
                <Navigation />
            </UserProvider>
        </GestureHandlerRootView>
    );
}
