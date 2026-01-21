import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/navigation/RootNavigator';
import * as Linking from 'expo-linking';

const linking = {
  prefixes: [
    Linking.createURL('/'), // For Production/Web
    'urbanride://',         // For Native Scheme
  ],
  config: {
    screens: {
      Home: 'home',
      LocationSearch: 'location-search',
      Payment: 'payment',
      PaymentSuccess: 'payment-success',
      PaymentFailure: 'payment-failure',
    },
  },
};

import { RideProvider } from './src/context/RideContext';
import { AuthProvider } from './src/context/AuthContext';

export default function App() {
  return (
    <SafeAreaProvider>
      <RideProvider>
        <AuthProvider>
          <NavigationContainer linking={linking}>
            <RootNavigator />
          </NavigationContainer>
        </AuthProvider>
      </RideProvider>
    </SafeAreaProvider>
  );
}
