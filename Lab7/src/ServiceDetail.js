import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Menu,
  MenuOptions,
  MenuOption,
  MenuTrigger,
} from 'react-native-popup-menu';
const API_URL = 'https://kami-backend-5rs0.onrender.com';
const ServiceDetail = ({ navigation, route }) => {
  const { itemId } = route.params;
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const fetchItems = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.get(`${API_URL}/services/${itemId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setItem(response.data);
      console.log(response.data);
    } catch (error) {
      console.error('Error fetching items:', error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchItems();
    });
    return unsubscribe;
  }, [navigation]);
  const confirmDelete = () => {
    Alert.alert(
      'Warning',
      'Are you sure you want to remove this service? This operation cannot be returned',
      [
        { text: 'CANCEL', style: 'cancel' },
        { text: 'DELETE', style: 'destructive', onPress: handleDelete },
      ],
      { cancelable: true },
    );
  };
  const handleDelete = async () => {
    setDeleting(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      await axios.delete(`${API_URL}/services/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      Alert.alert('Deleted', 'Dịch vụ đã được xóa.', [
        { text: 'OK', onPress: () => navigation.navigate('Home') },
      ]);
    } catch (error) {
      console.error('Error deleting service:', error);
      const message = error?.response?.data?.message || 'Xóa dịch vụ thất bại.';
      Alert.alert('Error', message);
    } finally {
      setDeleting(false);
    }
  };
  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Menu>
          <MenuTrigger>
            <Text style={{ color: '#fff', fontSize: 24, paddingRight: 12 }}>
              ⋮
            </Text>
          </MenuTrigger>
          <MenuOptions>
            <MenuOption onSelect={confirmDelete} text="Delete" />
          </MenuOptions>
        </Menu>
      ),
    });
  }, [navigation, handleDelete, confirmDelete]);
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#f57377ff" />
      </View>
    );
  }

  if (!item) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Service not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.itemContainer}>
        <Text style={styles.itemName}>
          Service name: <Text style={styles.itemValue}>{item.name}</Text>
        </Text>
        <Text style={styles.itemName}>
          Price: <Text style={styles.itemValue}>{item.price} ₫</Text>
        </Text>
        <Text style={styles.itemName}>
          Creator:{' '}
          <Text style={styles.itemValue}>
            {item.user?.name || item.user?.phone || 'N/A'}
          </Text>
        </Text>
        <Text style={styles.itemName}>
          Created:{' '}
          <Text style={styles.itemValue}>
            {new Date(item.createdAt).toLocaleString('vi-VN')}
          </Text>
        </Text>
        <Text style={styles.itemName}>
          Last update:{' '}
          <Text style={styles.itemValue}>
            {new Date(item.updatedAt).toLocaleString('vi-VN')}
          </Text>
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  itemContainer: {
    padding: 20,
    margin: 10,
    borderWidth: 2,
    borderColor: '#beb7b7ff',
    borderRadius: 10,
    backgroundColor: '#fff',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  itemValue: {
    fontSize: 16,
    fontWeight: 'normal',
    color: '#f57377ff',
  },
  itemPrice: {
    color: '#898484ff',
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  MainTitle: {
    fontSize: 48,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 10,
    color: '#f57377ff',
  },
});

export default ServiceDetail;
