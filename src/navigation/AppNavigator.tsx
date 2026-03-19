import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { HomeScreen } from '../screens/HomeScreen';
import { FoodScreen } from '../screens/FoodScreen';
import { SavedScreen } from '../screens/SavedScreen';
import { RestaurantDetailScreen } from '../screens/RestaurantDetailScreen';
import { TopPicksScreen } from '../screens/TopPicksScreen';
import { RootTabParamList, FoodStackParamList, SavedStackParamList } from '../types/navigation';
import { colors } from '../constants/colors';
import { useSaved } from '../context/SavedContext';

const Tab = createBottomTabNavigator<RootTabParamList>();
const FoodStack = createNativeStackNavigator<FoodStackParamList>();
const SavedStack = createNativeStackNavigator<SavedStackParamList>();

const DETAIL_SCREEN_OPTIONS = {
  headerShown: false,
};

function FoodNavigator() {
  return (
    <FoodStack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }}>
      <FoodStack.Screen name="FoodList" component={FoodScreen} />
      <FoodStack.Screen name="TopPicks" component={TopPicksScreen} />
      <FoodStack.Screen name="RestaurantDetail" component={RestaurantDetailScreen} options={DETAIL_SCREEN_OPTIONS} />
    </FoodStack.Navigator>
  );
}

function SavedNavigator() {
  return (
    <SavedStack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }}>
      <SavedStack.Screen name="SavedList" component={SavedScreen} />
      <SavedStack.Screen name="RestaurantDetail" component={RestaurantDetailScreen} options={DETAIL_SCREEN_OPTIONS} />
    </SavedStack.Navigator>
  );
}

function TabIcon({ name, focused, badge }: {
  name: React.ComponentProps<typeof Feather>['name'];
  focused: boolean;
  badge?: number;
}) {
  return (
    <View>
      <Feather name={name} size={22} color={focused ? colors.forest : colors.inkFaint} />
      {!!badge && badge > 0 && (
        <View style={iconStyles.badge}>
          <Text style={iconStyles.badgeText}>{badge}</Text>
        </View>
      )}
    </View>
  );
}

export function AppNavigator() {
  const { count } = useSaved();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingTop: 6,
          paddingBottom: Platform.OS === 'ios' ? 0 : 8,
          height: Platform.OS === 'ios' ? 80 : 62,
        },
        tabBarActiveTintColor: colors.forest,
        tabBarInactiveTintColor: colors.inkFaint,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
          marginTop: 2,
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ focused }) => <TabIcon name="home" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="FoodTab"
        component={FoodNavigator}
        options={{
          tabBarLabel: 'Food',
          tabBarIcon: ({ focused }) => <TabIcon name="map-pin" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="SavedTab"
        component={SavedNavigator}
        options={{
          tabBarLabel: 'Saved',
          tabBarIcon: ({ focused }) => <TabIcon name="bookmark" focused={focused} badge={count} />,
        }}
      />
    </Tab.Navigator>
  );
}

const iconStyles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.white,
  },
});
