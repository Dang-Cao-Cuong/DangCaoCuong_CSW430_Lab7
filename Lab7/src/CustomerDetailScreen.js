import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  FlatList,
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
import EvilIcons from 'react-native-vector-icons/EvilIcons';
const API_URL = 'https://kami-backend-5rs0.onrender.com';

const CustomerDetail = ({ navigation, route }) => {
  const { itemId } = route.params;
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const formatCurrency = value => {
    if (value === undefined || value === null) return '0 ₫';
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' ₫';
  };

  const fetchCustomerDetail = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');

      const response = await axios.get(`${API_URL}/Customers/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setItem(response.data);
      console.log(response.data);
    } catch (error) {
      console.error('Error fetching Customer details:', error);
      Alert.alert('Error', 'Could not fetch Customer details');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };
  const confirmDelete = () => {
    Alert.alert(
      'Warning',
      'Are you sure you want to remove this Customer? This operation cannot be returned',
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
      await axios.delete(`${API_URL}/Customers/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      Alert.alert('Deleted', 'Dịch vụ đã được xóa.', [
        { text: 'OK', onPress: () => navigation.goBack() },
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
    fetchCustomerDetail();
  }, [itemId]);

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
            <MenuOption
              onSelect={() => navigation.navigate('EditCustomer', { itemId })}
            >
              <View style={styles.row}>
                <EvilIcons name="pencil" size={24} />
                <Text style={styles.priceText}>Edit</Text>
              </View>
            </MenuOption>
            <MenuOption onSelect={confirmDelete}>
              <View style={styles.row}>
                <EvilIcons name="trash" size={24} />
                <Text style={styles.priceText}>Delete</Text>
              </View>
            </MenuOption>
          </MenuOptions>
        </Menu>
      ),
    });
  }, [navigation]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#f57377ff" />
      </View>
    );
  }
  const formatDate = dateString => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear().toString().slice(-2);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };
  const renderItem = ({ item }) => {
    const isCancelled = item.status === 'cancelled';

    return (
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.idText}>
            {item.id} - {formatDate(item.createdAt)}
            {isCancelled && (
              <Text style={styles.cancelledText}> - Cancelled</Text>
            )}
          </Text>
        </View>

        <View style={styles.bodyContainer}>
          <View style={styles.servicesColumn}>
            {item.services.map((service, index) => (
              <Text
                key={service._id || index}
                style={styles.serviceText}
                numberOfLines={1}
              >
                - {service.name}
              </Text>
            ))}
          </View>

          <View style={styles.priceColumn}>
            <Text style={styles.priceText}>{formatCurrency(item.price)}</Text>
          </View>
        </View>
      </View>
    );
  };
  if (!item) return null;

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>General information</Text>

        <View style={styles.row}>
          <Text style={styles.label}>Name:</Text>
          <Text style={styles.value}>{item.name}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Phone</Text>
          <Text style={styles.value}>{item.phone}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Total spent:</Text>
          <Text style={styles.value}>{formatCurrency(item.totalSpent)}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Time:</Text>
          <Text style={styles.value}>
            {new Date(item.createdAt).toLocaleString('vi-VN')}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Last update:</Text>
          <Text style={styles.value}>
            {new Date(item.updateBy).toLocaleString('vi-VN')}
          </Text>
        </View>
      </View>
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>Transaction history</Text>
      <FlatList
        data={item.transactions}
        renderItem={renderItem}
        keyExtractor={item => item._id}
        contentContainerStyle={{ padding: 2, paddingBottom: 80 }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No transactions found</Text>
          </View>
        }
      />
    </View>
      
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bodyContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  servicesColumn: {
    flex: 1,
    marginRight: 10,
  },
  priceText: {
    color: '#f57377ff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  serviceText: {
    fontSize: 14,
    color: '#444',
    marginBottom: 2,
  },
  idText: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#333',
  },
  priceColumn: {
    minWidth: 80,
    alignItems: 'flex-end',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,

    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#f57377ff',
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  headerRow: {
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
   
    marginBottom: 4,
    alignItems: 'center',
  },
  label: {
    color: '#666',
    fontSize: 14,
    fontWeight: '600',
  },
  value: {
    color: '#333',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'right',
    flex: 1,
    marginLeft: 10,
  },

  serviceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    alignItems: 'center',
  },
  serviceName: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  serviceQty: {
    fontSize: 14,
    color: '#666',
    marginHorizontal: 10,
  },
  servicePrice: {
    fontSize: 14,
    color: '#333',
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 10,
  },
  totalValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  finalPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#f57377ff',
  },
  cancelledText: {
    color: 'red',
    fontWeight: 'bold',
  },
  menuTriggerText: {
    color: '#fff',
    fontSize: 24,
    paddingRight: 15,
    fontWeight: 'bold',
  },
  menuOptions: {
    marginTop: 30,
    padding: 5,
    borderRadius: 8,
  },
  menuOptionText: {
    fontSize: 16,
    padding: 5,
    color: '#333',
  },
});

export default CustomerDetail;
