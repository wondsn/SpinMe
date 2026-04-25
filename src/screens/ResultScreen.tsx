import React, { useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { RootStackScreenProps } from '../navigation/AppNavigator';
import { useTheme } from '../contexts/ThemeContext';
import { InterstitialAd, TestIds, AdEventType } from 'react-native-google-mobile-ads';
import { AdsContext } from '../../App';

const ResultScreen: React.FC<RootStackScreenProps<'Result'>> = ({ route, navigation }) => {
  const { result } = route.params;
  const { currentTheme } = useTheme();
  const { isAdsInitialized } = useContext(AdsContext);

  const styles = createStyles(currentTheme);

  useFocusEffect(
    React.useCallback(() => {
      if (!isAdsInitialized) return;

      const interstitial = InterstitialAd.createForAdRequest(
        __DEV__ ? TestIds.INTERSTITIAL : 'ca-app-pub-9275842196552917/3101610320',
        { requestNonPersonalizedAdsOnly: true }
      );

      let loaded = false;
      const listener = interstitial.addAdEventListener(AdEventType.LOADED, () => {
        loaded = true;
        interstitial.show();
      });

      // 에러 핸들링 (선택)
      const errorListener = interstitial.addAdEventListener(AdEventType.ERROR, (error) => {
        console.error('전면광고 에러:', error);
      });

      interstitial.load();

      return () => {
        listener();
        errorListener();
      };
    }, [isAdsInitialized])
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>결과는...</Text>
        <View style={styles.resultContainer}>
          <Text style={styles.resultText}>{result}</Text>
        </View>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>다시 돌리기</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.homeButton]}
          onPress={() => navigation.navigate('Tabs')}
        >
          <Text style={styles.buttonText}>메인으로</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 40,
    color: theme.text,
  },
  resultContainer: {
    backgroundColor: theme.surface,
    padding: 30,
    borderRadius: 15,
    marginBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 200,
    minHeight: 100,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  resultText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: theme.primary,
    textAlign: 'center',
  },
  button: {
    backgroundColor: theme.primary,
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 25,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  homeButton: {
    backgroundColor: theme.secondary,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default ResultScreen; 