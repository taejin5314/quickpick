import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AppNavigator } from './src/navigation/AppNavigator';
import { SavedProvider } from './src/context/SavedContext';
import { DecisionProvider } from './src/context/DecisionContext';

export default function App() {
  return (
    <SafeAreaProvider>
      <SavedProvider>
        <DecisionProvider>
          <NavigationContainer>
            <AppNavigator />
            <StatusBar style="dark" />
          </NavigationContainer>
        </DecisionProvider>
      </SavedProvider>
    </SafeAreaProvider>
  );
}
