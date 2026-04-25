import AsyncStorage from '@react-native-async-storage/async-storage';
import { ChoiceGroup, HistoryItem, AppSettings } from '../types';
import { STORAGE_KEYS, MAX_HISTORY_ITEMS } from '../constants/storage';

// 선택지 그룹 저장
export const saveChoiceGroups = async (groups: ChoiceGroup[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.CHOICE_GROUPS, JSON.stringify(groups));
  } catch (error) {
    console.error('선택지 그룹 저장 실패:', error);
  }
};

// 선택지 그룹 로드
export const loadChoiceGroups = async (): Promise<ChoiceGroup[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.CHOICE_GROUPS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('선택지 그룹 로드 실패:', error);
    return [];
  }
};

// 즐겨찾기 그룹 저장
export const saveFavorites = async (favorites: ChoiceGroup[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
  } catch (error) {
    console.error('즐겨찾기 저장 실패:', error);
  }
};

// 즐겨찾기 그룹 로드
export const loadFavorites = async (): Promise<ChoiceGroup[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.FAVORITES);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('즐겨찾기 로드 실패:', error);
    return [];
  }
};

// 히스토리 저장
export const saveHistory = async (history: HistoryItem[]): Promise<void> => {
  try {
    // 최대 개수 제한
    const limitedHistory = history.slice(0, MAX_HISTORY_ITEMS);
    await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(limitedHistory));
  } catch (error) {
    console.error('히스토리 저장 실패:', error);
  }
};

// 히스토리 로드
export const loadHistory = async (): Promise<HistoryItem[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.HISTORY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('히스토리 로드 실패:', error);
    return [];
  }
};

// 히스토리에 새 항목 추가
export const addToHistory = async (historyItem: HistoryItem): Promise<void> => {
  try {
    const currentHistory = await loadHistory();
    const newHistory = [historyItem, ...currentHistory];
    await saveHistory(newHistory);
  } catch (error) {
    console.error('히스토리 추가 실패:', error);
  }
};

// 앱 설정 저장
export const saveSettings = async (settings: AppSettings): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.error('설정 저장 실패:', error);
  }
};

// 앱 설정 로드
export const loadSettings = async (): Promise<AppSettings> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : {
      currentTheme: 'default',
      vibrationEnabled: true,
      soundEnabled: true,
      adsEnabled: true,
    };
  } catch (error) {
    console.error('설정 로드 실패:', error);
    return {
      currentTheme: 'default',
      vibrationEnabled: true,
      soundEnabled: true,
      adsEnabled: true,
    };
  }
};

// 현재 테마 저장
export const saveCurrentTheme = async (themeId: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_THEME, themeId);
  } catch (error) {
    console.error('테마 저장 실패:', error);
  }
};

// 현재 테마 로드
export const loadCurrentTheme = async (): Promise<string> => {
  try {
    const themeId = await AsyncStorage.getItem(STORAGE_KEYS.CURRENT_THEME);
    return themeId || 'default';
  } catch (error) {
    console.error('테마 로드 실패:', error);
    return 'default';
  }
}; 

export interface Choice {
  id: string;
  text: string;
}

export const saveChoices = async (choices: Choice[]): Promise<void> => {
  try {
    const jsonValue = JSON.stringify(choices);
    await AsyncStorage.setItem(STORAGE_KEYS.CHOICES, jsonValue);
  } catch (e) {
    console.error('Error saving choices', e);
  }
};

export const loadChoices = async (): Promise<Choice[] | null> => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEYS.CHOICES);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (e) {
    console.error('Error loading choices', e);
    return null;
  }
}; 