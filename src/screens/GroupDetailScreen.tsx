import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  SafeAreaView,
  Modal,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { RootStackScreenProps } from '../navigation/AppNavigator';
import { ChoiceGroup, ChoiceItem } from '../types';
import { loadFavorites, saveFavorites } from '../utils/storage';
import { useTheme } from '../contexts/ThemeContext';
import Roulette, { RouletteRef } from '../components/Roulette';
import HapticFeedback from 'react-native-haptic-feedback';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const GroupDetailScreen: React.FC<RootStackScreenProps<'GroupDetail'>> = ({ route, navigation }) => {
  const { groupId } = route.params;
  const { currentTheme } = useTheme();
  const [group, setGroup] = useState<ChoiceGroup | null>(null);
  const [choices, setChoices] = useState<ChoiceItem[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isEditNameModalVisible, setIsEditNameModalVisible] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const rouletteRef = useRef<RouletteRef>(null);

  useFocusEffect(
    useCallback(() => {
      loadGroupData();
    }, [groupId])
  );

  const loadGroupData = async () => {
    try {
      const favorites = await loadFavorites();
      const foundGroup = favorites.find(fav => fav.id === groupId);
      if (foundGroup) {
        setGroup(foundGroup);
        setChoices(foundGroup.items);
        setNewGroupName(foundGroup.name);
      } else {
        Alert.alert('오류', '그룹을 찾을 수 없습니다.');
        navigation.goBack();
      }
    } catch (error) {
      console.error('그룹 로드 실패:', error);
      Alert.alert('오류', '그룹을 불러오는데 실패했습니다.');
      navigation.goBack();
    }
  };

  const saveGroupChanges = async (updatedChoices: ChoiceItem[], updatedName?: string) => {
    if (!group) return;

    try {
      const favorites = await loadFavorites();
      const updatedFavorites = favorites.map(fav => {
        if (fav.id === groupId) {
          return {
            ...fav,
            name: updatedName || fav.name,
            items: updatedChoices,
            updatedAt: Date.now(),
          };
        }
        return fav;
      });
      await saveFavorites(updatedFavorites);
      
      // 로컬 상태 업데이트
      setGroup(prev => prev ? {
        ...prev,
        name: updatedName || prev.name,
        items: updatedChoices,
        updatedAt: Date.now(),
      } : null);
    } catch (error) {
      console.error('그룹 저장 실패:', error);
      Alert.alert('오류', '변경사항을 저장하는데 실패했습니다.');
    }
  };

  const handleAddChoice = useCallback(() => {
    if (inputValue.trim() !== '') {
      const newChoice: ChoiceItem = {
        id: Date.now().toString(),
        text: inputValue.trim(),
        createdAt: Date.now(),
      };
      const updatedChoices = [...choices, newChoice];
      setChoices(updatedChoices);
      setInputValue('');
      saveGroupChanges(updatedChoices);
      
      try {
        HapticFeedback.trigger('impactLight');
      } catch (error) {
        console.error('햅틱 피드백 실패:', error);
      }
    }
  }, [inputValue, choices]);

  const handleRemoveChoice = useCallback((id: string) => {
    const updatedChoices = choices.filter(choice => choice.id !== id);
    setChoices(updatedChoices);
    saveGroupChanges(updatedChoices);
    
    try {
      HapticFeedback.trigger('impactLight');
    } catch (error) {
      console.error('햅틱 피드백 실패:', error);
    }
  }, [choices]);

  const handleClearAllChoices = useCallback(() => {
    if (choices.length === 0) return;
    
    Alert.alert(
      '모든 선택지 삭제',
      '정말로 모든 선택지를 삭제하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '삭제',
          style: 'destructive',
          onPress: () => {
            setChoices([]);
            saveGroupChanges([]);
            try {
              HapticFeedback.trigger('notificationSuccess');
            } catch (error) {
              console.error('햅틱 피드백 실패:', error);
            }
          },
        },
      ]
    );
  }, [choices.length]);

  const handleEditGroupName = useCallback(() => {
    setIsEditNameModalVisible(true);
  }, []);

  const handleSaveGroupName = useCallback(async () => {
    if (newGroupName.trim() === '') {
      Alert.alert('알림', '그룹 이름을 입력해주세요.');
      return;
    }
    
    await saveGroupChanges(choices, newGroupName.trim());
    setIsEditNameModalVisible(false);
  }, [newGroupName, choices]);

  const handleSpin = useCallback(() => {
    if (choices.length >= 2) {
      try {
        HapticFeedback.trigger('impactHeavy');
      } catch (error) {
        console.error('햅틱 피드백 실패:', error);
      }
      rouletteRef.current?.spin();
    } else {
      Alert.alert('알림', '선택지는 2개 이상이어야 합니다.');
    }
  }, [choices.length]);

  const handleSpinEnd = useCallback((selected: { id: string; text: string }) => {
    if (group) {
      navigation.navigate('Result', { 
        result: selected.text,
        selectedItem: choices.find(c => c.id === selected.id),
        groupName: group.name
      });
    }
  }, [group, choices, navigation]);

  const renderChoiceItem = ({ item }: { item: ChoiceItem }) => (
    <View style={styles.choiceItem}>
      <Text style={styles.choiceText}>{item.text}</Text>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleRemoveChoice(item.id)}
      >
        <Text style={styles.deleteButtonText}>삭제</Text>
      </TouchableOpacity>
    </View>
  );

  const styles = createStyles(currentTheme);

  if (!group) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>로딩 중...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        {/* <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← 뒤로</Text>
        </TouchableOpacity> */}
      </View>

      <View style={styles.titleContainer}>
        <Text style={styles.title}>{group.name}</Text>
        <TouchableOpacity onPress={handleEditGroupName} style={styles.editIconButton}>
          <MaterialIcons name="edit" size={22} color={currentTheme.primary} />
        </TouchableOpacity>
        <Text style={styles.subtitle}>{choices.length}개의 선택지</Text>
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="새 선택지 추가..."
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

      {choices.length > 0 && (
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.clearButton} onPress={handleClearAllChoices}>
            <Text style={styles.clearButtonText}>모두 삭제</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={choices}
        renderItem={renderChoiceItem}
        keyExtractor={(item) => item.id}
        style={styles.list}
        showsVerticalScrollIndicator={true}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>선택지가 없습니다.</Text>
            <Text style={styles.emptySubText}>
              위에서 새로운 선택지를 추가해보세요!
            </Text>
          </View>
        }
      />

      {/* 그룹 이름 편집 모달 */}
      <Modal
        visible={isEditNameModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsEditNameModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>그룹 이름 수정</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="그룹 이름을 입력하세요"
              placeholderTextColor={currentTheme.text + '80'}
              value={newGroupName}
              onChangeText={setNewGroupName}
              maxLength={50}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setNewGroupName(group.name);
                  setIsEditNameModalVisible(false);
                }}
              >
                <Text style={styles.cancelButtonText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSaveGroupName}
              >
                <Text style={styles.saveButtonText}>저장</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: theme.text,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  backButton: {
    fontSize: 16,
    color: theme.primary,
    fontWeight: '600',
  },
  editIconButton: {
    padding: 5,
    marginLeft: 6,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.text,
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: theme.text + '80',
    marginLeft: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: theme.surface,
    color: theme.text,
    marginRight: 10,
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
  actionsContainer: {
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  clearButton: {
    backgroundColor: theme.error,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  clearButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.text,
    textAlign: 'center',
    marginBottom: 10,
  },
  emptySubText: {
    fontSize: 14,
    color: theme.text + '80',
    textAlign: 'center',
    lineHeight: 20,
  },
  list: {
    flex: 1,
    paddingHorizontal: 20,
  },
  choiceItem: {
    backgroundColor: theme.surface,
    borderRadius: 12,
    padding: 15,
    marginVertical: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  choiceText: {
    flex: 1,
    fontSize: 16,
    color: theme.text,
    marginRight: 15,
  },
  deleteButton: {
    backgroundColor: theme.error,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  rouletteContainer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  spinButton: {
    backgroundColor: theme.primary,
    paddingVertical: 15,
    borderRadius: 25,
    marginTop: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  spinButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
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
    maxWidth: 300,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    color: theme.text,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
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
});

export default GroupDetailScreen; 