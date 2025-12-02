import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Dropdown } from 'react-native-element-dropdown';
import BouncyCheckbox from 'react-native-bouncy-checkbox';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const API_URL = 'https://kami-backend-5rs0.onrender.com';

const AddTransaction = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [customers, setCustomers] = useState([]);
  const [services, setServices] = useState([]);
  const [users, setUsers] = useState([]);

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedServices, setSelectedServices] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = await AsyncStorage.getItem('userToken');
        const config = { headers: { Authorization: `Bearer ${token}` } };

        const [customerRes, serviceRes, userRes] = await Promise.all([
          axios.get(`${API_URL}/customers`, config),
          axios.get(`${API_URL}/services`, config),
          axios.get(`${API_URL}/users`, config),
        ]);

        setCustomers(customerRes.data);
        setServices(serviceRes.data);
        setUsers(userRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
        Alert.alert('Error', 'Không thể tải dữ liệu.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleToggleService = (service, isChecked) => {
    setSelectedServices(prev => {
      const newState = { ...prev };
      if (isChecked) {
        newState[service._id] = {
          _id: service._id,
          quantity: 1,
          userId: users.length > 0 ? users[0]._id : null,
          price: service.price,
        };
      } else {
        delete newState[service._id];
      }
      return newState;
    });
  };

  const updateQuantity = (serviceId, delta) => {
    setSelectedServices(prev => {
      const currentItem = prev[serviceId];
      if (!currentItem) return prev;

      const newQuantity = currentItem.quantity + delta;
      if (newQuantity < 1) return prev;

      return {
        ...prev,
        [serviceId]: { ...currentItem, quantity: newQuantity },
      };
    });
  };

  const updateExecutor = (serviceId, userId) => {
    setSelectedServices(prev => {
      return {
        ...prev,
        [serviceId]: { ...prev[serviceId], userId: userId },
      };
    });
  };

  const calculateTotal = () => {
    let total = 0;
    Object.values(selectedServices).forEach(item => {
      total += item.price * item.quantity;
    });
    return total;
  };

  const handleSubmit = async () => {
    if (!selectedCustomer) {
      Alert.alert('Missing Info', 'Vui lòng chọn khách hàng.');
      return;
    }

    const servicesPayload = Object.values(selectedServices);
    if (servicesPayload.length === 0) {
      Alert.alert('Missing Info', 'Vui lòng chọn ít nhất một dịch vụ.');
      return;
    }

    try {
      const token = await AsyncStorage.getItem('userToken');
      const payload = {
        customerId: selectedCustomer,
        services: servicesPayload.map(s => ({
          _id: s._id,
          quantity: s.quantity,
          userId: s.userId,
        })),
      };

      console.log('Posting payload:', payload);

      await axios.post(`${API_URL}/transactions`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      Alert.alert('Success', 'Giao dịch đã được thêm thành công!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      console.error('Submit error:', error);
      Alert.alert('Error', 'Có lỗi xảy ra khi thêm giao dịch.');
    }
  };

  const formatCurrency = value => {
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' ₫';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#f57377ff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.label}>Customer *</Text>
        <Dropdown
          style={styles.dropdown}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          inputSearchStyle={styles.inputSearchStyle}
          data={customers}
          search
          maxHeight={300}
          labelField="name"
          valueField="_id"
          placeholder="Select customer"
          searchPlaceholder="Search..."
          value={selectedCustomer}
          onChange={item => {
            setSelectedCustomer(item._id);
          }}
        />

        {services.map(service => {
          const isSelected = !!selectedServices[service._id];
          const currentData = selectedServices[service._id];

          return (
            <View key={service._id} style={styles.serviceItem}>
              <BouncyCheckbox
                size={25}
                fillColor="#f6e79eff"
                unfillColor="#FFFFFF"
                text={service.name}
                iconStyle={{ borderColor: '#f6e79eff' }}
                innerIconStyle={{ borderWidth: 2 }}
                textStyle={{
                  textDecorationLine: 'none',
                  color: '#333',
                  fontWeight: '500',
                }}
                onPress={isChecked => handleToggleService(service, isChecked)}
              />

              {isSelected && (
                <View style={styles.detailContainer}>
                  <View style={styles.controlsRow}>
                    <View style={styles.quantityBox}>
                      <TouchableOpacity
                        style={styles.qtyBtn}
                        onPress={() => updateQuantity(service._id, -1)}
                      >
                        <Text style={styles.qtyText}>-</Text>
                      </TouchableOpacity>
                      <Text style={styles.qtyValue}>
                        {currentData.quantity}
                      </Text>
                      <TouchableOpacity
                        style={styles.qtyBtn}
                        onPress={() => updateQuantity(service._id, 1)}
                      >
                        <Text style={styles.qtyText}>+</Text>
                      </TouchableOpacity>
                    </View>

                    <Dropdown
                      style={styles.executorDropdown}
                      placeholderStyle={{ fontSize: 12, color: '#999' }}
                      selectedTextStyle={{ fontSize: 12 }}
                      data={users}
                      labelField="name"
                      valueField="_id"
                      placeholder="Executor"
                      value={currentData.userId}
                      onChange={item => {
                        updateExecutor(service._id, item._id);
                      }}
                    />
                  </View>
                  <Text>
                    Price:  
                    <Text style={styles.priceText}>
                      {' '}
                      {formatCurrency(service.price)}
                    </Text>
                  </Text>
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitText}>
            See summary: ({formatCurrency(calculateTotal())})
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 20, paddingBottom: 100 },

  label: { fontWeight: 'bold', marginBottom: 5, color: '#333' },

  dropdown: {
    height: 50,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    marginBottom: 20,
    backgroundColor: '#fff',
  },
  placeholderStyle: { fontSize: 16, color: '#999' },
  selectedTextStyle: { fontSize: 16, color: '#333' },
  inputSearchStyle: { height: 40, fontSize: 16 },

  serviceItem: {
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 10,
  },
  detailContainer: {
    marginLeft: 35,
    marginTop: 10,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },

  quantityBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    marginRight: 10,
  },
  qtyBtn: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
  qtyText: { fontSize: 18, fontWeight: 'bold' },
  qtyValue: { width: 30, textAlign: 'center', fontSize: 16 },

  executorDropdown: {
    flex: 1,
    height: 35,
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 8,
  },
  priceText: {
    color: '#f57377ff',
    fontWeight: 'bold',
    marginTop: 5,
    textAlign: 'left',
  },

  footer: {
    position: 'absolute',
    bottom: 25,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  submitButton: {
    backgroundColor: '#f57377ff',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default AddTransaction;
