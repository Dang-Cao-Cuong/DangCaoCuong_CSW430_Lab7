import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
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

const TransactionDetail = ({ navigation, route }) => {
  const { itemId } = route.params;
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  const formatCurrency = value => {
    if (value === undefined || value === null) return '0 ₫';
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' ₫';
  };

  const fetchTransactionDetail = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');

      const response = await axios.get(`${API_URL}/transactions/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setItem(response.data);
    } catch (error) {
      console.error('Error fetching transaction details:', error);
      Alert.alert('Error', 'Could not fetch transaction details');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactionDetail();
  }, [itemId]);
  const handleCancelTransaction = () => {
    Alert.alert(
      'Warning',
      'Are you sure you want to cancel this transaction? This will affect the customer transaction information',
      [
        {
          text: 'CANCEL',
          style: 'cancel',
        },
        {
          text: 'YES',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('userToken');

              await axios.delete(`${API_URL}/transactions/${itemId}`, {
                headers: { Authorization: `Bearer ${token}` },
              });

              Alert.alert('Success', 'Transaction cancelled successfully', [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (error) {
              console.error('Cancel error:', error);
              Alert.alert('Error', 'Failed to cancel transaction');
            }
          },
        },
      ],
    );
  };
  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Menu>
          <MenuTrigger>
            <Text style={styles.menuTriggerText}>⋮</Text>
          </MenuTrigger>
          <MenuOptions>
            <MenuOption>
              <Text>See more detail</Text>
            </MenuOption>
            <MenuOption onSelect={handleCancelTransaction}><Text style={styles.cancle}>Cancel transaction</Text>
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

  if (!item) return null;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>General information</Text>

        <View style={styles.row}>
          <Text style={styles.label}>Transaction code</Text>
          <Text style={styles.value}>{item.id}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Customer</Text>
          <Text style={styles.value}>
            {item.customer?.name || 'Guest'} - {item.customer?.phone || ''}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Creation time</Text>
          <Text style={styles.value}>
            {new Date(item.createdAt).toLocaleString('vi-VN')}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Status</Text>
          <Text
            style={[
              styles.value,
              { color: item.status === 'cancelled' ? 'red' : 'green' },
            ]}
          >
            {item.status === 'cancelled' ? 'Cancelled' : 'Completed'}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Service list</Text>

        {item.services.map((service, index) => (
          <View key={service._id || index} style={styles.serviceItem}>
            <View style={{ flex: 1 }}>
              <Text style={styles.serviceName}>{service.name}</Text>
            </View>
            <Text style={styles.serviceQty}>x{service.quantity}</Text>
            <Text style={styles.servicePrice}>
              {formatCurrency(service.price)}
            </Text>
          </View>
        ))}

        <View style={styles.divider} />

        <View style={styles.row}>
          <Text style={styles.label}>Total</Text>
          <Text style={styles.totalValue}>
            {formatCurrency(item.priceBeforePromotion)}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Cost</Text>

        <View style={styles.row}>
          <Text style={styles.label}>Amount of money</Text>
          <Text style={styles.value}>
            {formatCurrency(item.priceBeforePromotion)}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Discount</Text>
          <Text style={styles.value}>
            - {formatCurrency(item.priceBeforePromotion - item.price)}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.row}>
          <Text style={[styles.label, { fontWeight: 'bold', color: '#000' }]}>
            Total payment
          </Text>
          <Text style={styles.finalPrice}>{formatCurrency(item.price)}</Text>
        </View>
      </View>
    </ScrollView>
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
  cancle:{
    color:'#f20909ff'
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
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

export default TransactionDetail;
