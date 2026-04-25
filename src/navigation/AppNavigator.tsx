import React, { useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator, StackScreenProps } from '@react-navigation/stack';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';
import { AdsContext } from '../../App';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

import MainScreen from '../screens/MainScreen';
import ResultScreen from '../screens/ResultScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import SettingsScreen from '../screens/SettingsScreen';
import HistoryScreen from '../screens/HistoryScreen';
import GroupDetailScreen from '../screens/GroupDetailScreen';

// TabNavigator에 들어갈 스크린 타입
export type TabParamList = {
  Home: undefined;
  Favorites: undefined;
  History: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();

function TabNavigator() {
  const { currentTheme } = useTheme();
  const { isAdsInitialized } = useContext(AdsContext);
  
  return (
    <View style={styles.container}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerStyle: { backgroundColor: currentTheme.background },
          headerTintColor: currentTheme.text,
          tabBarStyle: { backgroundColor: currentTheme.background },
          tabBarActiveTintColor: currentTheme.primary,
          tabBarInactiveTintColor: currentTheme.text + '80',
          tabBarIcon: ({ color, size }) => {
            let iconName = '';
            if (route.name === 'Home') iconName = 'home';
            else if (route.name === 'Favorites') iconName = 'star';
            else if (route.name === 'History') iconName = 'history';
            else if (route.name === 'Settings') iconName = 'settings';
            return <MaterialIcons name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen
          name="Home"
          component={MainScreen}
          options={{
            title: '홈',
            headerShown: true,
          }}
        />
        <Tab.Screen
          name="Favorites"
          component={FavoritesScreen}
          options={{ 
            title: '즐겨찾기',
            headerShown: true,
          }}
        />
        <Tab.Screen
          name="History"
          component={HistoryScreen}
          options={{ 
            title: '히스토리',
            headerShown: true,
          }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ 
            title: '설정',
            headerShown: true,
          }}
        />
      </Tab.Navigator>
      {isAdsInitialized ? (
        <BannerAd
          unitId={__DEV__ ? TestIds.BANNER : 'ca-app-pub-9275842196552917/8659659968'}
          size={BannerAdSize.ADAPTIVE_BANNER}
          requestOptions={{ requestNonPersonalizedAdsOnly: true }}
        />
      ) : null}
    </View>
  );
}

// RootStack에 들어갈 스크린 타입
export type RootStackParamList = {
  Tabs: undefined;
  Result: { result: string; selectedItem?: any; groupName?: string };
  GroupDetail: { groupId: string };
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  StackScreenProps<RootStackParamList, T>;

const RootStack = createStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { currentTheme } = useTheme();

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        <RootStack.Screen name="Tabs" component={TabNavigator} options={{ headerShown: false }} />
        <RootStack.Screen name="Result" component={ResultScreen} options={{ headerShown: true, title: '결과', headerStyle: { backgroundColor: currentTheme.background }, headerTintColor: currentTheme.text }} />
        <RootStack.Screen name="GroupDetail" component={GroupDetailScreen} options={{ headerShown: true, title: '그룹 상세', headerStyle: { backgroundColor: currentTheme.background }, headerTintColor: currentTheme.text }} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
}); 