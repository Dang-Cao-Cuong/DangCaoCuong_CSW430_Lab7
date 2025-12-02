/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MenuProvider } from 'react-native-popup-menu';


import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';


import Login from './src/Login';
import AddServiceScreen from './src/AddServiceScreen';
import ServiceDetail from './src/ServiceDetail';
import EditService from './src/EditService';
import AddCustomerService from './src/AddCustomerScreen';
import TransactionDetail from './src/TransactionDetail';
import MainTabNavigator from './src/MainTabNavigator';
import CustomerDetailScreen from './src/CustomerDetailScreen';
import EditCustomer from './src/EditCustomer';
import AddTransaction from './src/AddTransactionsScreen';
const Stack = createNativeStackNavigator();

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <MenuProvider>
        <NavigationContainer>
          <Stack.Navigator initialRouteName="Login">

            <Stack.Screen
              name="Login"
              component={Login}
              options={{ headerShown: false }}
            />


            <Stack.Screen
              name="Home"
              component={MainTabNavigator}
              options={{
                headerShown: false,

              }}
            />


            <Stack.Screen
              name="AddServiceScreen"
              component={AddServiceScreen}
              options={{
                title: 'Add Service',
                headerStyle: { backgroundColor: '#f57377ff' },
                headerTitleStyle: { color: '#fff' },
                headerTintColor: '#fff',
                headerBackVisible: true,
              }}
            />
            <Stack.Screen
              name="ServiceDetail"
              component={ServiceDetail}
              options={{
                title: 'Service detail',
                headerStyle: { backgroundColor: '#f57377ff' },
                headerTitleStyle: { color: '#fff' },
                headerTintColor: '#fff',
                headerBackVisible: true,
              }}
            />
            <Stack.Screen
              name="EditService"
              component={EditService}
              options={{
                title: 'Edit Service',
                headerStyle: { backgroundColor: '#f57377ff' },
                headerTitleStyle: { color: '#fff' },
                headerTintColor: '#fff',
                headerBackVisible: true,
              }}
            />
            <Stack.Screen
              name="AddCustomerScreen"
              component={AddCustomerService}
              options={{
                title: 'Add Customer',
                headerStyle: { backgroundColor: '#f57377ff' },
                headerTitleStyle: { color: '#fff' },
                headerTintColor: '#fff',
                headerBackVisible: true,
              }}
            />
            <Stack.Screen
              name="TransactionDetail"
              component={TransactionDetail}
              options={{
                title: 'Transaction Detail',
                headerStyle: { backgroundColor: '#f57377ff' },
                headerTitleStyle: { color: '#fff' },
                headerTintColor: '#fff',
                headerBackVisible: true,
              }}
            />
            <Stack.Screen
              name="CustomerDetailScreen"
              component={CustomerDetailScreen}
              options={{
                title: 'Customer Detail ',
                headerStyle: { backgroundColor: '#f57377ff' },
                headerTitleStyle: { color: '#fff' },
                headerTintColor: '#fff',
                headerBackVisible: true,
              }} />
              <Stack.Screen
              name='EditCustomer'
              component={EditCustomer}
              options={{
                title: 'Edit Customer',
                headerStyle: { backgroundColor: '#f57377ff' },
                headerTitleStyle: { color: '#fff' },
                headerTintColor: '#fff',
                headerBackVisible: true,
              }} />
              <Stack.Screen
              name='AddTransaction'
              component={AddTransaction}
              options={{
                title:'Add Transaction',
                headerStyle: { backgroundColor: '#f57377ff' },
                headerTitleStyle: { color: '#fff' },
                headerTintColor: '#fff',
                headerBackVisible: true,
              }}/>
          </Stack.Navigator>
        </NavigationContainer>
      </MenuProvider>
    </SafeAreaProvider>
  );
}



export default App;