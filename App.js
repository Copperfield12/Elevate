import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  useFonts,
  CormorantGaramond_300Light, CormorantGaramond_300Light_Italic,
  CormorantGaramond_400Regular, CormorantGaramond_500Medium,
  CormorantGaramond_600SemiBold,
} from '@expo-google-fonts/cormorant-garamond';
import { DM_Sans_400Regular, DM_Sans_500Medium } from '@expo-google-fonts/dm-sans';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { AppProvider, useApp   } from './src/context/AppContext';
import LoginScreen      from './src/screens/LoginScreen';
import OnboardingScreen from './src/screens/Onboarding/OnboardingScreen';
import DashboardScreen  from './src/screens/DashboardScreen';
import CoachScreen      from './src/screens/CoachScreen';
import TasksScreen      from './src/screens/TasksScreen';
import JournalScreen    from './src/screens/JournalScreen';
import ProfileScreen    from './src/screens/ProfileScreen';
import TabIcon          from './src/components/TabIcon';
import { colors, font } from './src/theme';

const Tab   = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function Loader() {
  return (
    <View style={{ flex:1, backgroundColor:colors.dark, alignItems:'center', justifyContent:'center' }}>
      <ActivityIndicator color={colors.terra} size="large" />
    </View>
  );
}

function AppTabs() {
  const { loaded } = useApp();
  if (!loaded) return <Loader />;

  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor:colors.card, shadowColor:'transparent', elevation:0, borderBottomWidth:1, borderBottomColor:colors.border },
        headerTitleStyle: { fontFamily:font.serif, fontSize:22, color:colors.text },
        tabBarStyle: { backgroundColor:colors.card, borderTopColor:colors.border, borderTopWidth:1, height:68, paddingBottom:8, paddingTop:6 },
        tabBarActiveTintColor:   colors.terra,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize:10, fontFamily:font.sansMed, marginTop:0 },
      }}
    >
      <Tab.Screen name="Home"    component={DashboardScreen} options={{ headerTitle:'Dashboard', tabBarIcon:({focused})=><TabIcon name="Home"    focused={focused}/> }} />
      <Tab.Screen name="Tasks"   component={TasksScreen}     options={{                          tabBarIcon:({focused})=><TabIcon name="Tasks"   focused={focused}/> }} />
      <Tab.Screen name="Coach"   component={CoachScreen}     options={{ headerTitle:'AI Coach',  tabBarIcon:({focused})=><TabIcon name="Coach"   focused={focused}/> }} />
      <Tab.Screen name="Journal" component={JournalScreen}   options={{                          tabBarIcon:({focused})=><TabIcon name="Journal" focused={focused}/> }} />
      <Tab.Screen name="Profile" component={ProfileScreen}   options={{                          tabBarIcon:({focused})=><TabIcon name="Profile" focused={focused}/> }} />
    </Tab.Navigator>
  );
}

function AuthedApp() {
  const [onboarded, setOnboarded] = useState(null);
  useEffect(() => {
    AsyncStorage.getItem('elevate:onboarded').then(v => setOnboarded(v === 'true'));
  }, []);
  if (onboarded === null) return <Loader />;
  if (!onboarded) return <OnboardingScreen onComplete={() => setOnboarded(true)} />;
  return <AppTabs />;
}

function RootNavigator() {
  const { user } = useAuth();
  return (
    <Stack.Navigator screenOptions={{ headerShown:false, animation:'fade' }}>
      {user
        ? <Stack.Screen name="App"   component={() => <AppProvider><AuthedApp /></AppProvider>} />
        : <Stack.Screen name="Login" component={LoginScreen} />
      }
    </Stack.Navigator>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    CormorantGaramond_300Light, CormorantGaramond_300Light_Italic,
    CormorantGaramond_400Regular, CormorantGaramond_500Medium, CormorantGaramond_600SemiBold,
    DM_Sans_400Regular, DM_Sans_500Medium,
  });
  if (!fontsLoaded) return <Loader />;
  return (
    <AuthProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}
