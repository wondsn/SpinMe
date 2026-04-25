import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  FlatList,
  SafeAreaView,
  Modal,
} from 'react-native';
import HapticFeedback from 'react-native-haptic-feedback';
import { TabParamList, RootStackParamList } from '../navigation/AppNavigator';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { StackScreenProps } from '@react-navigation/stack';
import Roulette, { RouletteRef } from '../components/Roulette';
import { saveChoices, loadChoices, Choice, addToHistory, saveFavorites, loadFavorites } from '../utils/storage';
import { loadSettings } from '../utils/storage';
import { HistoryItem, ChoiceGroup, ChoiceItem, AppSettings } from '../types';
import { MAX_GROUP_NAME_LENGTH, DEFAULT_GROUP_NAME } from '../constants/storage';
import { useTheme } from '../contexts/ThemeContext';
import TrackPlayer, { Event } from 'react-native-track-player';

type MainScreenProps = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Home'>,
  StackScreenProps<RootStackParamList>
>;

const MainScreen: React.FC<MainScreenProps> = ({ navigation }) => {
  const { currentTheme } = useTheme();
  const [choices, setChoices] = useState<Choice[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const rouletteRef = useRef<RouletteRef>(null);
  const isInitialMount = useRef(true);
  const [isFavoriteModalVisible, setIsFavoriteModalVisible] = useState(false);
  const [isLoadFavoriteModalVisible, setIsLoadFavoriteModalVisible] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [favorites, setFavorites] = useState<ChoiceGroup[]>([]);

  useEffect(() => {
    const fetchChoices = async () => {
      try {
        const savedChoices = await loadChoices();
        if (savedChoices) {
          setChoices(savedChoices);
        }
      } catch (error) {
        console.error('선택지 로드 실패:', error);
      }
    };
    fetchChoices();
  }, []);

  useEffect(() => {
    const loadSettingsData = async () => {
      try {
        const savedSettings = await loadSettings();
        setSettings(savedSettings);
      } catch (error) {
        console.error('설정 로드 실패:', error);
      }
    };
    loadSettingsData();
  }, []);

  useEffect(() => {
    const loadFavoritesData = async () => {
      try {
        const savedFavorites = await loadFavorites();
        setFavorites(savedFavorites);
      } catch (error) {
        console.error('즐겨찾기 로드 실패:', error);
      }
    };
    loadFavoritesData();
  }, []);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
    } else {
      const saveChoicesData = async () => {
        try {
          await saveChoices(choices);
        } catch (error) {
          console.error('선택지 저장 실패:', error);
        }
      };
      saveChoicesData();
    }
  }, [choices]);

  useEffect(() => {
    const playbackListener = TrackPlayer.addEventListener(Event.PlaybackState, () => {});
    return () => {
      playbackListener.remove();
    };
  }, []);

  const handleAddChoice = useCallback(() => {
    if (inputValue.trim() !== '') {
      setChoices(prev => [...prev, { id: Date.now().toString(), text: inputValue.trim() }]);
      setInputValue('');
      try {
        HapticFeedback.trigger('impactLight');
      } catch (error) {
        console.error('햅틱 피드백 실패:', error);
      }
    }
  }, [inputValue]);

  const handleRemoveChoice = useCallback((id: string) => {
    setChoices(prev => prev.filter(choice => choice.id !== id));
    try {
      HapticFeedback.trigger('impactLight');
    } catch (error) {
      console.error('햅틱 피드백 실패:', error);
    }
  }, []);

  const handleReset = useCallback(() => {
    if (choices.length === 0) return;
    Alert.alert(
      '모두 삭제',
      '정말로 모든 선택지를 삭제하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '확인',
          onPress: () => {
            setChoices([]);
            try {
              HapticFeedback.trigger('notificationSuccess');
            } catch (error) {
              console.error('햅틱 피드백 실패:', error);
            }
          },
          style: 'destructive',
        },
      ],
      { cancelable: true }
    );
  }, [choices.length]);

  const handleSpin = useCallback(() => {
    if (choices.length >= 2) {
      try {
        if (settings?.hapticFeedbackEnabled) {
          HapticFeedback.trigger('impactHeavy');
        }
      } catch (error) {
        console.error('햅틱 피드백 실패:', error);
      }
      rouletteRef.current?.spin();
    } else {
      Alert.alert('알림', '선택지는 2개 이상이어야 합니다.');
    }
  }, [choices.length, settings?.hapticFeedbackEnabled]);
  
  const handleSpinEnd = async (selected: { id: string; text: string }) => {
    try {
      // 히스토리에 결과 저장
      const historyItem: HistoryItem = {
        id: Date.now().toString(),
        groupId: 'main',
        groupName: '메인 선택지',
        selectedItem: {
          id: selected.id,
          text: selected.text,
          createdAt: Date.now(),
        },
        timestamp: Date.now(),
      };
      
      await addToHistory(historyItem);
      navigation.navigate('Result', { result: selected.text });
    } catch (error) {
      console.error('스핀 결과 처리 실패:', error);
      navigation.navigate('Result', { result: selected.text });
    }
  };

  const handleSaveToFavorites = useCallback(() => {
    if (choices.length < 2) {
      Alert.alert('알림', '즐겨찾기에 저장하려면 선택지가 2개 이상 필요합니다.');
      return;
    }
    setNewGroupName(DEFAULT_GROUP_NAME);
    setIsFavoriteModalVisible(true);
  }, [choices.length]);

  const handleConfirmSaveFavorite = async () => {
    if (newGroupName.trim() === '') {
      Alert.alert('알림', '그룹 이름을 입력해주세요.');
      return;
    }

    try {
      const currentFavorites = await loadFavorites();
      
      const choiceItems: ChoiceItem[] = choices.map(c => ({ ...c, createdAt: Date.now() }));

      const newFavoriteGroup: ChoiceGroup = {
        id: Date.now().toString(),
        name: newGroupName.trim(),
        items: choiceItems,
        isFavorite: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      await saveFavorites([...currentFavorites, newFavoriteGroup]);
      setFavorites([...currentFavorites, newFavoriteGroup]);
      Alert.alert('저장 완료', '선택지 그룹이 즐겨찾기에 저장되었습니다.');
      setIsFavoriteModalVisible(false);
      setNewGroupName('');
    } catch (error) {
      console.error('즐겨찾기 저장 실패:', error);
      Alert.alert('오류', '저장 중 오류가 발생했습니다.');
    }
  };

  const handleLoadFromFavorites = useCallback(() => {
    if (favorites.length === 0) {
      Alert.alert('알림', '저장된 즐겨찾기가 없습니다.');
      return;
    }
    setIsLoadFavoriteModalVisible(true);
  }, [favorites.length]);

  const handleLoadFavorite = useCallback((favorite: ChoiceGroup) => {
    Alert.alert(
      '즐겨찾기 불러오기',
      `"${favorite.name}"을(를) 불러오시겠습니까?\n현재 선택지가 모두 삭제됩니다.`,
      [
        { text: '취소', style: 'cancel' },
        {
          text: '불러오기',
          onPress: () => {
            const choiceItems: Choice[] = favorite.items.map(item => ({
              id: item.id,
              text: item.text,
            }));
            setChoices(choiceItems);
            setIsLoadFavoriteModalVisible(false);
            try {
              HapticFeedback.trigger('notificationSuccess');
            } catch (error) {
              console.error('햅틱 피드백 실패:', error);
            }
          },
        },
      ]
    );
  }, []);

  const styles = useMemo(() => createStyles(currentTheme), [currentTheme]);
  const containerStyle = useMemo(() => styles.container, [styles]);

  // HeaderComponent 분리
  const HeaderComponent = useMemo(() => (
    <>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="선택지를 입력하세요..."
          placeholderTextColor={currentTheme.text + '80'}
          value={inputValue}
          onChangeText={setInputValue}
          onSubmitEditing={handleAddChoice}
          returnKeyType="done"
        />
        <TouchableOpacity style={styles.addButton} onPress={handleAddChoice}>
          <Text style={styles.addButtonText}>추가</Text>
        </TouchableOpacity>
      </View>
      {choices.length > 0 ? (
        <Roulette 
          ref={rouletteRef}
          choices={choices} 
          onSpinEnd={handleSpinEnd}
          soundEnabled={settings?.soundEnabled ?? true}
        />
      ) : (
        <View style={styles.emptyRouletteContainer}>
          <Text style={styles.emptyRouletteText}>선택지를 추가하여</Text>
          <Text style={styles.emptyRouletteText}>룰렛을 채워보세요!</Text>
        </View>
      )}
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={[styles.actionButton, styles.resetButton]} onPress={handleReset}>
          <Text style={styles.actionButtonText}>초기화</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionButton, styles.spinButton]} onPress={handleSpin}>
          <Text style={styles.actionButtonText}>룰렛 돌리기</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>선택지 목록</Text>
        <View style={styles.favoriteButtons}>
          <TouchableOpacity style={styles.favoriteButton} onPress={handleLoadFromFavorites}>
            <Text style={styles.favoriteButtonText}>📂 불러오기</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.favoriteButton} onPress={handleSaveToFavorites}>
            <Text style={styles.favoriteButtonText}>⭐ 저장</Text>
          </TouchableOpacity>
        </View>
      </View>
    </>
  ), [styles, currentTheme, inputValue, handleAddChoice, choices, handleSpinEnd, handleReset, handleSpin, handleLoadFromFavorites, handleSaveToFavorites]);

  const renderItem = useCallback(({ item }: { item: Choice }) => (
    <View style={styles.choiceItem}>
      <Text style={styles.choiceText}>{item.text}</Text>
      <TouchableOpacity onPress={() => handleRemoveChoice(item.id)}>
        <Text style={styles.removeButton}>삭제</Text>
      </TouchableOpacity>
    </View>
  ), [styles, handleRemoveChoice]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        style={styles.list}
        contentContainerStyle={containerStyle}
        data={choices}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={HeaderComponent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      />

      {/* 즐겨찾기 저장 모달 */}
      <Modal
        visible={isFavoriteModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsFavoriteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>즐겨찾기에 저장</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="그룹 이름을 입력하세요"
              placeholderTextColor={currentTheme.text + '80'}
              value={newGroupName}
              onChangeText={setNewGroupName}
              maxLength={MAX_GROUP_NAME_LENGTH}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setNewGroupName('');
                  setIsFavoriteModalVisible(false);
                }}
              >
                <Text style={styles.cancelButtonText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleConfirmSaveFavorite}
              >
                <Text style={styles.saveButtonText}>저장</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 즐겨찾기 불러오기 모달 */}
      <Modal
        visible={isLoadFavoriteModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsLoadFavoriteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>즐겨찾기에서 불러오기</Text>
            <FlatList
              data={favorites}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.favoriteItem}
                  onPress={() => handleLoadFavorite(item)}
                >
                  <Text style={styles.favoriteItemName}>{item.name}</Text>
                  <Text style={styles.favoriteItemCount}>
                    {item.items.length}개의 선택지
                  </Text>
                </TouchableOpacity>
              )}
              style={styles.favoriteList}
            />
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setIsLoadFavoriteModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>닫기</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const createStyles = (theme: any) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.background,
  },
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: theme.text,
  },
  inputContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 8,
    padding: 12,
    marginRight: 10,
    fontSize: 16,
    backgroundColor: theme.surface,
    color: theme.text,
  },
  addButton: {
    backgroundColor: theme.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyRouletteContainer: {
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderRadius: 12,
    marginBottom: 20,
  },
  emptyRouletteText: {
    fontSize: 18,
    color: theme.text + '80',
    textAlign: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 8,
    marginHorizontal: 5,
  },
  resetButton: {
    backgroundColor: theme.error,
  },
  spinButton: {
    backgroundColor: theme.primary,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.text,
  },
  favoriteButtons: {
    flexDirection: 'row',
  },
  favoriteButton: {
    backgroundColor: theme.secondary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginLeft: 8,
  },
  favoriteButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  list: {
    // maxHeight: 200, // FlatList가 전체 스크롤을 담당하므로 제거
  },
  choiceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 15,
    backgroundColor: theme.surface,
    borderRadius: 8,
    marginBottom: 8,
  },
  choiceText: {
    flex: 1,
    fontSize: 16,
    color: theme.text,
  },
  removeButton: {
    color: theme.error,
    fontSize: 14,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: theme.background,
    borderRadius: 12,
    padding: 20,
    width: '80%',
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: theme.text,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
    backgroundColor: theme.surface,
    color: theme.text,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  saveButton: {
    backgroundColor: theme.primary,
  },
  cancelButtonText: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  favoriteList: {
    maxHeight: 300,
    marginBottom: 20,
  },
  favoriteItem: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    backgroundColor: theme.surface,
    borderRadius: 8,
    marginBottom: 8,
  },
  favoriteItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text,
    marginBottom: 4,
  },
  favoriteItemCount: {
    fontSize: 14,
    color: theme.text + '80',
  },
});

export default MainScreen; 