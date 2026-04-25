import { Theme } from '../types';

export const THEMES: Record<string, Theme> = {
  default: {
    id: 'default',
    name: '기본',
    primary: '#007AFF',
    secondary: '#5856D6',
    background: '#FFFFFF',
    surface: '#F2F2F7',
    text: '#000000',
    accent: '#FF3B30',
    border: '#C6C6C8',
    error: '#FF3B30',
    success: '#34C759',
    warning: '#FF9500',
  },
  dark: {
    id: 'dark',
    name: '다크',
    primary: '#0A84FF',
    secondary: '#5E5CE6',
    background: '#000000',
    surface: '#1C1C1E',
    text: '#FFFFFF',
    accent: '#FF453A',
    border: '#38383A',
    error: '#FF453A',
    success: '#30D158',
    warning: '#FF9F0A',
  },
  green: {
    id: 'green',
    name: '그린',
    primary: '#34C759',
    secondary: '#30D158',
    background: '#FFFFFF',
    surface: '#F2F2F7',
    text: '#000000',
    accent: '#FF3B30',
    border: '#C6C6C8',
    error: '#FF3B30',
    success: '#34C759',
    warning: '#FF9500',
  },
  purple: {
    id: 'purple',
    name: '퍼플',
    primary: '#AF52DE',
    secondary: '#BF5AF2',
    background: '#FFFFFF',
    surface: '#F2F2F7',
    text: '#000000',
    accent: '#FF3B30',
    border: '#C6C6C8',
    error: '#FF3B30',
    success: '#34C759',
    warning: '#FF9500',
  },
};

export const getTheme = (themeId: string): Theme => {
  return THEMES[themeId] || THEMES.default;
};

// 기본 테마 색상
export const LIGHT_THEME = {
  id: 'light',
  name: '라이트',
  primary: '#f4511e',
  secondary: '#757575',
  background: '#ffffff',
  surface: '#f8f9fa',
  text: '#212529',
  accent: '#ff6b35',
  border: '#dee2e6',
  error: '#dc3545',
  success: '#28a745',
  warning: '#ffc107',
};

export const DARK_THEME = {
  id: 'dark',
  name: '다크',
  primary: '#ff6b35',
  secondary: '#adb5bd',
  background: '#121212',
  surface: '#1e1e1e',
  text: '#ffffff',
  accent: '#f4511e',
  border: '#2d2d2d',
  error: '#ff6b6b',
  success: '#51cf66',
  warning: '#ffd43b',
};

// 룰렛 색상 팔레트
export const ROULETTE_COLORS = [
  '#f4511e', // 주황
  '#ffb300', // 노랑
  '#7cb342', // 초록
  '#00acc1', // 청록
  '#5e35b1', // 보라
  '#d81b60', // 분홍
  '#ff5722', // 빨강
  '#4caf50', // 녹색
  '#2196f3', // 파랑
  '#9c27b0', // 자주
  '#ff9800', // 주황
  '#795548', // 갈색
];

// 그라데이션 색상
export const GRADIENT_COLORS = {
  primary: ['#f4511e', '#ff6b35'],
  secondary: ['#757575', '#9e9e9e'],
  success: ['#28a745', '#51cf66'],
  warning: ['#ffc107', '#ffd43b'],
  error: ['#dc3545', '#ff6b6b'],
};

// 투명도 색상
export const TRANSPARENT_COLORS = {
  primary: 'rgba(244, 81, 30, 0.1)',
  secondary: 'rgba(117, 117, 117, 0.1)',
  success: 'rgba(40, 167, 69, 0.1)',
  warning: 'rgba(255, 193, 7, 0.1)',
  error: 'rgba(220, 53, 69, 0.1)',
}; 