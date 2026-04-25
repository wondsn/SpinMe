import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  SafeAreaView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ChoiceGroup } from '../types';
import { saveChoiceGroups, loadChoiceGroups, saveFavorites, loadFavorites } from '../utils/storage';
import { MAX_GROUP_NAME_LENGTH, DEFAULT_GROUP_NAME } from '../constants/storage';
import { useTheme } from '../contexts/ThemeContext';

const FavoritesScreen = ({ navigation }: any) => {
  const { currentTheme } = useTheme();
  const [favorites, setFavorites] = useState<ChoiceGroup[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');

  useFocusEffect(
    useCallback(() => {
      loadFavoritesData();
    }, [])
  );

  const loadFavoritesData = async () => {
    const savedFavorites = await loadFavorites();
    setFavorites(savedFavorites);
  };

  const handleAddFavorite = () => {
    setIsModalVisible(true);
  };

  const handleSaveFavorite = async () => {
    if (newGroupName.trim() === '') {
      Alert.alert('알림', '그룹 이름을 입력해주세요.');
      return;
    }

    const newFavorite: ChoiceGroup = {
      id: Date.now().toString(),
      name: newGroupName.trim(),
      items: [],
      isFavorite: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const updatedFavorites = [...favorites, newFavorite];
    setFavorites(updatedFavorites);
    await saveFavorites(updatedFavorites);
    
    setNewGroupName('');
    setIsModalVisible(false);
  };

  const handleDeleteFavorite = (id: string) => {
    Alert.alert(
      '즐겨찾기 삭제',
      '정말로 이 즐겨찾기를 삭제하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '삭제',
          style: 'destructive',
          onPress: async () => {
            const updatedFavorites = favorites.filter(fav => fav.id !== id);
            setFavorites(updatedFavorites);
            await saveFavorites(updatedFavorites);
          },
        },
      ]
    );
  };

  const handleEditFavorite = (favorite: ChoiceGroup) => {
    navigation.navigate('GroupDetail', { groupId: favorite.id });
  };

  const renderFavoriteItem = ({ item }: { item: ChoiceGroup }) => (
    <TouchableOpacity 
      style={styles.favoriteItem}
      onPress={() => handleEditFavorite(item)}
      activeOpacity={0.7}
    >
      <View style={styles.favoriteInfo}>
        <Text style={styles.favoriteName}>{item.name}</Text>
        <Text style={styles.favoriteCount}>
          {item.items.length}개의 선택지
        </Text>
        <Text style={styles.favoriteDate}>
          {new Date(item.updatedAt).toLocaleDateString('ko-KR')}
        </Text>
      </View>
      <View style={styles.favoriteActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleEditFavorite(item)}
        >
          <Text style={styles.actionButtonText}>편집</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDeleteFavorite(item.id)}
        >
          <Text style={[styles.actionButtonText, styles.deleteButtonText]}>삭제</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const styles = createStyles(currentTheme);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.addButton} onPress={handleAddFavorite}>
          <Text style={styles.addButtonText}>+ 새 그룹</Text>
        </TouchableOpacity>
      </View>

      {favorites.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>즐겨찾기된 그룹이 없습니다.</Text>
          <Text style={styles.emptySubText}>
            자주 사용하는 선택지 그룹을 즐겨찾기에 추가해보세요!
          </Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          renderItem={renderFavoriteItem}
          keyExtractor={(item) => item.id}
          style={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      <Modal
        visible={isModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>새 즐겨찾기 그룹</Text>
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
                  setIsModalVisible(false);
                }}
              >
                <Text style={styles.cancelButtonText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSaveFavorite}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.text,
  },
  addButton: {
    backgroundColor: theme.primary,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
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
  favoriteItem: {
    backgroundColor: theme.surface,
    borderRadius: 12,
    padding: 15,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  favoriteInfo: {
    marginBottom: 12,
  },
  favoriteName: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.text,
    marginBottom: 4,
  },
  favoriteCount: {
    fontSize: 14,
    color: theme.text + '80',
    marginBottom: 4,
  },
  favoriteDate: {
    fontSize: 12,
    color: theme.text + '60',
  },
  favoriteActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionButton: {
    backgroundColor: theme.secondary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginLeft: 8,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  deleteButton: {
    backgroundColor: theme.error,
  },
  deleteButtonText: {
    color: '#fff',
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

export default FavoritesScreen; 