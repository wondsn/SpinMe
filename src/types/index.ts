// 선택지 항목 타입
export interface ChoiceItem {
  id: string;
  text: string;
  createdAt: number;
}

// 선택지 그룹 타입
export interface ChoiceGroup {
  id: string;
  name: string;
  items: ChoiceItem[];
  isFavorite: boolean;
  createdAt: number;
  updatedAt: number;
}

// 히스토리 항목 타입
export interface HistoryItem {
  id: string;
  groupId: string;
  groupName: string;
  selectedItem: ChoiceItem;
  timestamp: number;
}

// 테마 타입
export interface Theme {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  background: string;
  text: string;
  accent: string;
  surface: string;
  border: string;
  error: string;
  success: string;
  warning: string;
}

// 앱 설정 타입
export interface AppSettings {
  currentTheme: string;
  vibrationEnabled: boolean;
  soundEnabled: boolean;
  adsEnabled: boolean;
  hapticFeedbackEnabled: boolean;
  autoSaveEnabled: boolean;
}

// 룰렛 결과 타입
export interface RouletteResult {
  selectedItem: ChoiceItem;
  groupName: string;
  timestamp: number;
  spinDuration: number;
}

// 네비게이션 파라미터 타입
export type RootStackParamList = {
  Main: undefined;
  Result: {
    result: string;
    selectedItem?: ChoiceItem;
    groupName?: string;
  };
  Favorites: undefined;
  Settings: undefined;
  History: undefined;
  GroupDetail: {
    groupId: string;
  };
};

// 룰렛 컴포넌트 ref 타입
export interface RouletteRef {
  spin: () => void;
  reset: () => void;
}

// 사운드 설정 타입
export interface SoundSettings {
  enabled: boolean;
  volume: number;
  spinSound: boolean;
  resultSound: boolean;
  tickSound: boolean;
}

// 데이터 백업/복원 타입
export interface BackupData {
  version: string;
  timestamp: number;
  choiceGroups: ChoiceGroup[];
  favorites: ChoiceGroup[];
  history: HistoryItem[];
  settings: AppSettings;
}

// 앱 통계 타입
export interface AppStats {
  totalSpins: number;
  totalChoices: number;
  favoriteGroups: number;
  lastUsed: number;
  mostUsedGroup?: string;
} 