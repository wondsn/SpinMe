import { ChoiceItem, ChoiceGroup } from '../types';

// 고유 ID 생성
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// 랜덤 선택 함수
export const getRandomChoice = (items: ChoiceItem[]): ChoiceItem | null => {
  if (items.length === 0) return null;
  const randomIndex = Math.floor(Math.random() * items.length);
  return items[randomIndex];
};

// 선택지 그룹 생성
export const createChoiceGroup = (name: string, items: ChoiceItem[]): ChoiceGroup => {
  return {
    id: generateId(),
    name,
    items,
    isFavorite: false,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
};

// 선택지 항목 생성
export const createChoiceItem = (text: string): ChoiceItem => {
  return {
    id: generateId(),
    text: text.trim(),
    createdAt: Date.now(),
  };
};

// 텍스트 유효성 검사
export const isValidChoiceText = (text: string): boolean => {
  return text.trim().length > 0 && text.trim().length <= 50;
};

// 선택지 그룹 유효성 검사
export const isValidChoiceGroup = (group: ChoiceGroup): boolean => {
  return (
    group.name.trim().length > 0 &&
    group.items.length >= 2 &&
    group.items.every(item => isValidChoiceText(item.text))
  );
};

// 날짜 포맷팅
export const formatDate = (timestamp: number): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

  if (diffInHours < 1) {
    return '방금 전';
  } else if (diffInHours < 24) {
    return `${Math.floor(diffInHours)}시간 전`;
  } else if (diffInHours < 24 * 7) {
    return `${Math.floor(diffInHours / 24)}일 전`;
  } else {
    return date.toLocaleDateString('ko-KR');
  }
};

// 배열 셔플 함수
export const shuffleArray = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}; 