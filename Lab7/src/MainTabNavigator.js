import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';

import Home from './Home';
import TransactionScreen from './TransactionScreen';
import CustomerScreen from './CustomerScreen';
import SettingScreen from './SettingScreen';

const Tab = createBottomTabNavigator();

function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'HomeTab') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Transaction') {
            iconName = focused ? 'cash' : 'cash-outline';
          } else if (route.name === 'Customer') {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === 'Setting') {
            iconName = focused ? 'settings' : 'settings-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#f57377ff',
        tabBarInactiveTintColor: 'gray',
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={Home}
        options={{
          title: 'HomeTab',
          headerBackVisible: false,
          headerStyle: {
            backgroundColor: '#f57377ff',
          },
          headerTitleStyle: {
            color: '#fff',
          },
        }}
      />
      <Tab.Screen
        name="Transaction"
        component={TransactionScreen}
        options={{
          title: 'Transaction',
          headerBackVisible: false,
          headerStyle: {
            backgroundColor: '#f57377ff',
          },
          headerTitleStyle: {
            color: '#fff',
          },
        }}
      />
      <Tab.Screen
        name="Customer"
        component={CustomerScreen}
        options={{
          title: 'Customer',
          headerBackVisible: false,
          headerStyle: {
            backgroundColor: '#f57377ff',
          },
          headerTitleStyle: {
            color: '#fff',
          },
        }}
      />
      <Tab.Screen
        name="Setting"
        component={SettingScreen}
        options={{
          title: 'Setting',
          headerBackVisible: false,
          headerStyle: {
            backgroundColor: '#f57377ff',
          },
          headerTitleStyle: {
            color: '#fff',
          },
        }}
      />
    </Tab.Navigator>
  );
}

export default MainTabNavigator;
