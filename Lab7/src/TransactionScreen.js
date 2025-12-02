import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'https://kami-backend-5rs0.onrender.com';

const TransactionScreen = ({ navigation }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTransaction = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.get(`${API_URL}/transactions`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setTransactions(response.data);
      console.log(response.data);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchTransaction();
    });
    return unsubscribe;
  }, [navigation]);

  const formatCurrency = value => {
    if (!value) return '0 ₫';
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' ₫';
  };

  const formatDate = dateString => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear().toString().slice(-2);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#f57377ff" />
      </View>
    );
  }

  const renderItem = ({ item }) => {
    const isCancelled = item.status === 'cancelled';

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() =>
          navigation.navigate('TransactionDetail', { itemId: item._id })
        }
      >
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

        <Text style={styles.customerText}>
          Customer: {item.customer?.name || 'Guest'}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={transactions}
        renderItem={renderItem}
        keyExtractor={item => item._id}
        contentContainerStyle={{ padding: 10, paddingBottom: 80 }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No transactions found</Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddTransaction')}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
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

  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    padding: 12,
    marginBottom: 10,

    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },

  headerRow: {
    marginBottom: 8,
  },
  idText: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#333',
  },
  cancelledText: {
    color: 'red',
    fontWeight: 'bold',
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
  serviceText: {
    fontSize: 14,
    color: '#444',
    marginBottom: 2,
  },
  priceColumn: {
    minWidth: 80,
    alignItems: 'flex-end',
  },
  priceText: {
    color: '#f57377ff',
    fontWeight: 'bold',
    fontSize: 15,
  },

  customerText: {
    fontSize: 13,
    color: '#999',
  },

  fab: {
    position: 'absolute',
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    right: 20,
    bottom: 20,
    backgroundColor: '#f57377ff',
    borderRadius: 25,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
  },
  fabIcon: {
    fontSize: 30,
    color: '#fff',
    lineHeight: 32,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
});

export default TransactionScreen;
