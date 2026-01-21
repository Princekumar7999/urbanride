import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoginScreen } from '../screens/LoginScreen';
import { SignupScreen } from '../screens/SignupScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { LocationSearchScreen } from '../screens/LocationSearchScreen';
import { RootStackParamList } from './types';

import { PaymentScreen } from '../screens/PaymentScreen';
import { PaymentSuccessScreen } from '../screens/PaymentSuccessScreen';
import { PaymentFailureScreen } from '../screens/PaymentFailureScreen';
import { RideRatingScreen } from '../screens/RideRatingScreen';
import { RideHistoryScreen } from '../screens/RideHistoryScreen';
import { ProfileScreen } from '../screens/ProfileScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

import { useAuth } from '../context/AuthContext';
import { View, ActivityIndicator } from 'react-native';
import { COLORS } from '../constants/theme';

export const RootNavigator = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.white }}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            {!user ? (
                // Auth Stack
                <Stack.Group>
                    <Stack.Screen name="Login" component={LoginScreen} />
                    <Stack.Screen name="Signup" component={SignupScreen} />
                </Stack.Group>
            ) : (
                // App Stack
                <Stack.Group>
                    <Stack.Screen name="Home" component={HomeScreen} />
                    <Stack.Screen name="LocationSearch" component={LocationSearchScreen} />
                    <Stack.Screen name="Payment" component={PaymentScreen} />
                    <Stack.Screen name="PaymentSuccess" component={PaymentSuccessScreen} />
                    <Stack.Screen name="PaymentFailure" component={PaymentFailureScreen} />
                    <Stack.Screen name="RideRating" component={RideRatingScreen} />
                    <Stack.Screen name="RideHistory" component={RideHistoryScreen} />
                    <Stack.Screen name="Profile" component={ProfileScreen} />
                </Stack.Group>
            )}
        </Stack.Navigator>
    );
};
