import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
  Alert,
  SafeAreaView,
} from 'react-native';
import { AppSettings } from '../types';
import { loadSettings, saveSettings } from '../utils/storage';
import { useTheme } from '../contexts/ThemeContext';

const SettingsScreen = () => {
  const { currentTheme, currentThemeId, setTheme, availableThemes } = useTheme();
  const [settings, setSettings] = useState<AppSettings>({
    currentTheme: 'default',
    vibrationEnabled: true,
    soundEnabled: true,
    adsEnabled: true,
    hapticFeedbackEnabled: true,
    autoSaveEnabled: true,
  });

  useEffect(() => {
    loadSettingsData();
  }, []);

  const loadSettingsData = async () => {
    const savedSettings = await loadSettings();
    setSettings(savedSettings);
  };

  const handleSettingChange = async (key: keyof AppSettings, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    await saveSettings(newSettings);
  };

  const handleThemeChange = async (themeId: string) => {
    await setTheme(themeId);
    await handleSettingChange('currentTheme', themeId);
  };

  const handleResetSettings = () => {
    Alert.alert(
      '설정 초기화',
      '모든 설정을 기본값으로 초기화하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '초기화',
          style: 'destructive',
          onPress: async () => {
            const defaultSettings: AppSettings = {
              currentTheme: 'default',
              vibrationEnabled: true,
              soundEnabled: true,
              adsEnabled: true,
              hapticFeedbackEnabled: true,
              autoSaveEnabled: true,
            };
            setSettings(defaultSettings);
            await saveSettings(defaultSettings);
            await setTheme('default');
          },
        },
      ]
    );
  };

  const renderSettingItem = (
    title: string,
    description: string,
    type: 'switch' | 'theme',
    value?: any,
    onPress?: (value?: any) => void
  ) => (
    <View style={styles.settingItem}>
      <View style={styles.settingInfo}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingDescription}>{description}</Text>
      </View>
      {type === 'switch' && (
        <Switch
          value={value}
          onValueChange={onPress}
          trackColor={{ false: currentTheme.border, true: currentTheme.primary }}
          thumbColor={value ? '#fff' : '#f4f3f4'}
        />
      )}
      {type === 'theme' && (
        <TouchableOpacity style={styles.themeSelector} onPress={onPress}>
          <Text style={styles.themeText}>{availableThemes[value]?.name || '기본'}</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const styles = createStyles(currentTheme);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>테마</Text>
          <View style={styles.themeContainer}>
            {Object.keys(availableThemes).map((themeId) => (
              <TouchableOpacity
                key={themeId}
                style={[
                  styles.themeOption,
                  currentThemeId === themeId && styles.selectedTheme,
                ]}
                onPress={() => handleThemeChange(themeId)}
              >
                <View
                  style={[
                    styles.themeColor,
                    { backgroundColor: availableThemes[themeId].primary },
                  ]}
                />
                <Text
                  style={[
                    styles.themeName,
                    currentThemeId === themeId && styles.selectedThemeText,
                  ]}
                >
                  {availableThemes[themeId].name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>앱 설정</Text>
          {renderSettingItem(
            '진동 피드백',
            '버튼 터치 시 진동을 제공합니다',
            'switch',
            settings.vibrationEnabled,
            (value) => handleSettingChange('vibrationEnabled', value)
          )}
          {renderSettingItem(
            '사운드 효과',
            '룰렛 돌리기 시 사운드를 재생합니다',
            'switch',
            settings.soundEnabled,
            (value) => handleSettingChange('soundEnabled', value)
          )}
          {renderSettingItem(
            '햅틱 피드백',
            'iOS에서 더 세밀한 진동 피드백을 제공합니다',
            'switch',
            settings.hapticFeedbackEnabled,
            (value) => handleSettingChange('hapticFeedbackEnabled', value)
          )}
          {renderSettingItem(
            '자동 저장',
            '선택지 변경 시 자동으로 저장합니다',
            'switch',
            settings.autoSaveEnabled,
            (value) => handleSettingChange('autoSaveEnabled', value)
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>광고</Text>
          {renderSettingItem(
            '광고 표시',
            '앱 내 광고를 표시합니다',
            'switch',
            settings.adsEnabled,
            (value) => handleSettingChange('adsEnabled', value)
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>데이터 관리</Text>
          <TouchableOpacity style={styles.resetButton} onPress={handleResetSettings}>
            <Text style={styles.resetButtonText}>설정 초기화</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>앱 정보</Text>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>버전</Text>
            <Text style={styles.infoValue}>1.0.0</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>개발자</Text>
            <Text style={styles.infoValue}>SpinMe Team</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: theme.text,
  },
  themeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  themeOption: {
    width: '48%',
    backgroundColor: theme.surface,
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedTheme: {
    borderColor: theme.primary,
    backgroundColor: theme.primary + '20',
  },
  themeColor: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginBottom: 8,
  },
  themeName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text,
  },
  selectedThemeText: {
    color: theme.primary,
    fontWeight: 'bold',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  settingInfo: {
    flex: 1,
    marginRight: 15,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text,
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: theme.text + '80',
  },
  themeSelector: {
    backgroundColor: theme.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.border,
  },
  themeText: {
    fontSize: 14,
    color: theme.text,
    fontWeight: '500',
  },
  resetButton: {
    backgroundColor: theme.error,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  infoLabel: {
    fontSize: 16,
    color: theme.text,
  },
  infoValue: {
    fontSize: 16,
    color: theme.text + '80',
    fontWeight: '500',
  },
});

export default SettingsScreen; 