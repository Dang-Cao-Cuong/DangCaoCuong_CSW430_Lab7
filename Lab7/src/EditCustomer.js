import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'https://kami-backend-5rs0.onrender.com';

const EditCustomer = ({ navigation, route }) => {
  const { itemId } = route.params;
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const fetchItem = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.get(`${API_URL}/Customers/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = response.data;
      setItem(data);
      setName(data.name ?? '');
      setPhone(data.phone != null ? String(data.phone) : '0');
    } catch (error) {
      console.error('Error fetching item:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchItem();
    });

    fetchItem();
    return unsubscribe;
  }, [navigation]);

  const handlePhoneChange = text => {
    const cleaned = text.replace(/[^0-9]/g, '');
    setPhone(cleaned);
  };
  
  const handleSave = async () => {
    const trimmedName = name.trim();
    const phoneNumber = Number(phone || 0);

    if (!trimmedName) {
      console.error('Name không được trống');
      return;
    }
    if (isNaN(phoneNumber) ) {
      console.error('Phone không được trống');
      return;
    }

    setSaving(true);
    try {
      const token = await AsyncStorage.getItem('userToken');

      const info = {
        name: trimmedName,
        phone:phoneNumber,
      };

      const res = await axios.put(`${API_URL}/Customers/${itemId}`, info, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res?.data) {
        setItem(res.data);
        setName(res.data.name ?? trimmedName);
        setPhone(
          res.data.phone != null ? String(res.data.phone) : String(phoneNumber),
        );
      }

      Alert.alert('Success', 'Cập nhật thông tin thành công.', [
        {
          text: 'OK',
          onPress: () => navigation.navigate('CustomerDetailScreen', { itemId: item._id }),
        },
      ]);
    } catch (error) {
      console.error('Error updating service:', error);
    } finally {
     
      setSaving(false);
    }
  };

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
        <Text>Service not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.itemContainer}>
        <Text style={styles.label}>Customer name *</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Input Customer name"
          style={styles.input}
          returnKeyType="done"
          autoCapitalize="words"
        />

        <Text style={[styles.label, { marginTop: 16 }]}>Phone *</Text>
        <TextInput
          value={phone}
          onChangeText={handlePhoneChange}
          placeholder="0"
          keyboardType="numeric"
          style={styles.input}
          returnKeyType="done"
        />

        <View style={styles.row}>
          <TouchableOpacity
            style={[styles.button, saving && styles.buttonDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Save</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  itemContainer: {
    padding: 20,
    margin: 10,
    borderWidth: 2,
    borderColor: '#beb7b7ff',
    borderRadius: 10,
    backgroundColor: '#fff',
  },

  input: {
    borderWidth: 1,
    borderColor: '#e4dede',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: '#fafafa',
  },

  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  button: {
    flex: 1,
    backgroundColor: '#f57377ff',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginRight: 8,
  },

  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
});

export default EditCustomer;
