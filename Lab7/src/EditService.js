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

const EditService = ({ navigation, route }) => {
  const { itemId } = route.params;
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [priceText, setPriceText] = useState('');

  const fetchItem = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.get(`${API_URL}/services/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = response.data;
      setItem(data);
      setName(data.name ?? '');
      setPriceText(data.price != null ? String(data.price) : '0');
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
  }, [navigation, itemId]);

  const handlePriceChange = text => {
    const cleaned = text.replace(/[^0-9]/g, '');
    setPriceText(cleaned);
  };

  const handleSave = async () => {
    const trimmedName = name.trim();
    const priceNumber = Number(priceText || 0);

    if (!trimmedName) {
      console.error('Name không được trống');
      return;
    }
    if (isNaN(priceNumber) || priceNumber < 0) {
      console.error('Price không hợp lệ.');
      return;
    }

    setSaving(true);
    try {
      const token = await AsyncStorage.getItem('userToken');

      const payload = {
        id: itemId,
        name: trimmedName,
        price: priceNumber,
      };

      const res = await axios.put(`${API_URL}/services/${itemId}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res?.data) {
        setItem(res.data);
        setName(res.data.name ?? trimmedName);
        setPriceText(
          res.data.price != null ? String(res.data.price) : String(priceNumber),
        );
      }

      Alert.alert('Success', 'Cập nhật dịch vụ thành công.', [
        {
          text: 'OK',
          onPress: () => navigation.navigate('ServiceDetail', { itemId: item._id }),
        },
      ]);
    } catch (error) {
      console.error('Error updating service:', error);
    } finally {
      navigation.navigate('ServiceDetail', { itemId: item._id })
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
        <Text style={styles.label}>Service name *</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Input a service name"
          style={styles.input}
          returnKeyType="done"
          autoCapitalize="words"
        />

        <Text style={[styles.label, { marginTop: 16 }]}>Price *</Text>
        <TextInput
          value={priceText}
          onChangeText={handlePriceChange}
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

export default EditService;
