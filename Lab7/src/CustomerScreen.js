import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
const API_URL = 'https://kami-backend-5rs0.onrender.com';

const CustomerScreen = ({ navigation }) => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCustomers = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.get(`${API_URL}/customers`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setCustomers(response.data);
      console.log(response.data);
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchCustomers();
    });
    return unsubscribe;
  }, [navigation]);

  const formatCurrency = value => {
    if (!value) return '0 ₫';
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' ₫';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#f57377ff" />
      </View>
    );
  }

  const renderItem = ({ item }) => {
    const isMember = item.loyalty !== 'normal';

    return (
      <TouchableOpacity
        style={styles.itemContainer}
        onPress={() => navigation.navigate('CustomerDetailScreen',{ itemId: item._id })}
      >
        <View style={styles.itemContent}>
          <View style={styles.rowLabel}>
            <Text style={styles.label}>Customer: </Text>
            <Text style={styles.value}>{item.name}</Text>
          </View>

          <View style={styles.rowLabel}>
            <Text style={styles.label}>Phone: </Text>
            <Text style={styles.value}>{item.phone}</Text>
          </View>

          <View style={styles.rowLabel}>
            <Text style={styles.label}>Total money:</Text>
            <Text
              style={[styles.value, { color: '#f57377ff', fontWeight: 'bold' }]}
            >
              {formatCurrency(item.totalSpent)}
            </Text>
          </View>
        </View>

        <View style={styles.iconContainer}>
          <MaterialCommunityIcons name="crown" size={24} color={'#f57377ff'} />
          <Text style={[styles.loyaltyText, { color: '#f57377ff' }]}>
            {isMember ? 'Member' : 'Guest'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      

      <FlatList
        data={customers}
        renderItem={renderItem}
        keyExtractor={item => item._id}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No customers found</Text>
          </View>
        }
      />
      <View style={styles.listHeader}>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() =>  navigation.navigate('AddCustomerScreen')}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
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
  MainTitle: {
    fontSize: 48,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 10,
    color: '#f57377ff',
  },
  listHeader: {
    
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  addButton: {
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
  addButtonText: {
    fontSize: 30,
    color: '#fff',
    marginTop: -2,
  },
  itemContainer: {
    flexDirection: 'row',
    padding: 15,
    marginHorizontal: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#beb7b7ff',
    borderRadius: 10,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  itemContent: {
    flex: 1,
  },
  rowLabel: {
    flexDirection: 'row',
    marginBottom: 5,
  },
  label: {
    color: '#898484ff',
    fontSize: 14,
    fontWeight: '600',
  },
  value: {
    color: '#000',
    fontSize: 14,
    fontWeight: 'bold',
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: 10,
  },
  loyaltyText: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    marginTop: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
});

export default CustomerScreen;
