/**
 * SpinMe 앱
 * 랜덤 선택기 앱
 *
 * @format
 */

import React, { useEffect, useState } from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import mobileAds from 'react-native-google-mobile-ads';
import TrackPlayer, { Event } from 'react-native-track-player';
import AppNavigator from './src/navigation/AppNavigator';
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';
import { initializeSounds, cleanupSounds } from './src/utils/sound';

// 광고 초기화 상태를 전역으로 관리
export const AdsContext = React.createContext<{
  isAdsInitialized: boolean;
}>({
  isAdsInitialized: false,
});

function AppContent() {
  const { currentTheme } = useTheme();
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <>
      <StatusBar 
        barStyle={currentTheme.id === 'dark' ? 'light-content' : 'dark-content'} 
        backgroundColor={currentTheme.background}
      />
      <AppNavigator />
    </>
  );
}

function App() {
  const [isAdsInitialized, setIsAdsInitialized] = useState(false);

  useEffect(() => {
    // TrackPlayer 경고 방지용 이벤트 리스너 등록
    const playbackListener = TrackPlayer.addEventListener(Event.PlaybackState, () => {});
    return () => {
      playbackListener.remove();
    };
  }, []);

  useEffect(() => {
    // Google Mobile Ads SDK 초기화
    const initializeAds = async () => {
      try {
        await mobileAds().initialize();
        console.log('Google Mobile Ads SDK 초기화 완료');
        setIsAdsInitialized(true);
      } catch (error) {
        console.error('Google Mobile Ads SDK 초기화 실패:', error);
        setIsAdsInitialized(false);
      }
    };

    // 사운드 초기화
    const initializeApp = async () => {
      try {
        await initializeSounds();
        console.log('사운드 초기화 완료');
      } catch (error) {
        console.error('사운드 초기화 실패:', error);
      }
      await initializeAds();
    };

    initializeApp();

    // 앱 종료 시 사운드 정리
    return () => {
      cleanupSounds();
    };
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AdsContext.Provider value={{ isAdsInitialized }}>
        <ThemeProvider>
          <AppContent />
        </ThemeProvider>
      </AdsContext.Provider>
    </GestureHandlerRootView>
  );
}

export default App;
