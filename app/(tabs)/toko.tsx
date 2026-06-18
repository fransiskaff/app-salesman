import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, TextInput, TouchableOpacity, 
  Alert, ActivityIndicator, ScrollView, KeyboardAvoidingView, Platform 
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import axios from 'axios';
import { Picker } from '@react-native-picker/picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function TambahTokoScreen() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [salesmanId, setSalesmanId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    nama_toko: '',
    alamat: '',
    area: '', // Mengganti pemilik & no_telp menjadi area
  });

  // 2. UBAH LOCALHOST MENJADI IP ADDRESS LAPTOP ANDA
  const baseUrl = "http://10.12.9.236:8000";

  // Ambil ID Salesman yang sedang login saat halaman dibuka
  useEffect(() => {
    const fetchUserId = async () => {
      try {
        // 3. GUNAKAN ASYNC STORAGE UNTUK MENGAMBIL TOKEN
        const token = await AsyncStorage.getItem('mobile_token');
        
        if (!token) return; // Jika tidak ada token, batalkan proses

        const response = await axios.get(`${baseUrl}/api/user`, {
          headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }
        });
        setSalesmanId(response.data.id);
      } catch (error) {
        console.error("Gagal mendapatkan ID Salesman:", error);
      }
    };
    fetchUserId();
  }, []);

  const handleSimpanToko = async () => {
    if (!formData.nama_toko.trim() || !formData.alamat.trim()) {
      Alert.alert('Perhatian', 'Nama Toko dan Alamat wajib diisi!');
      return;
    }

    if (!salesmanId) {
      Alert.alert('Sesi Tidak Valid', 'Gagal memuat profil Anda. Silakan login ulang.');
      return;
    }

    setIsSubmitting(true);
    try {
      // 4. AMBIL TOKEN SECARA ASYNC SEBELUM MENGIRIM DATA
      const token = await AsyncStorage.getItem('mobile_token'); 
      
      // Menggabungkan data form dengan id_salesman
      const payload = {
        ...formData,
        id_salesman: salesmanId
      };

      await axios.post(`${baseUrl}/api/toko`, payload, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }
      });

      Alert.alert('Sukses!', 'Toko baru berhasil didaftarkan.');
      setFormData({ nama_toko: '', alamat: '', area: '' }); // Reset form

    } catch (error: any) {
      console.error(error.response?.data || error.message);
      const pesanError = error.response?.data?.message || 'Terjadi kesalahan saat menyimpan data. Pastikan IP server benar.';
      Alert.alert('Gagal', pesanError);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        
        <View style={styles.header}>
          <FontAwesome name="map-marker" size={40} color="#10b981" />
          <Text style={styles.headerTitle}>Daftarkan Toko Baru</Text>
          <Text style={styles.headerSubtitle}>Tambahkan mitra toko ke dalam wilayah operasional.</Text>
        </View>

        <View style={styles.formCard}>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nama Toko <Text style={{color: 'red'}}>*</Text></Text>
            <View style={styles.inputWrapper}>
              <FontAwesome name="building-o" size={18} color="#9ca3af" style={styles.inputIcon} />
              <TextInput 
                style={styles.input}
                placeholder="Contoh: Toko Sinar Jaya"
                value={formData.nama_toko}
                onChangeText={(text) => setFormData({...formData, nama_toko: text})}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
  <Text style={styles.label}>Area / Wilayah <Text style={{color: 'red'}}>*</Text></Text>
  <View style={[styles.inputWrapper, { paddingHorizontal: 0 }]}> 
    <Picker
      selectedValue={formData.area}
      style={{ flex: 1, height: 50 }}
      onValueChange={(itemValue) => setFormData({...formData, area: itemValue})}
    >
      <Picker.Item label="-- Pilih Wilayah --" value="" />
      <Picker.Item label="Surabaya Barat" value="Surabaya Barat" />
      <Picker.Item label="Surabaya Selatan" value="Surabaya Selatan" />
      <Picker.Item label="Surabaya Timur" value="Surabaya Timur" />
      <Picker.Item label="Surabaya Utara" value="Surabaya Utara" />
      <Picker.Item label="Surabaya Pusat" value="Surabaya Pusat" />
    </Picker>
  </View>
</View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Alamat Lengkap <Text style={{color: 'red'}}>*</Text></Text>
            <View style={styles.inputWrapper}>
              <FontAwesome name="location-arrow" size={18} color="#9ca3af" style={styles.inputIcon} />
              <TextInput 
                style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
                placeholder="Detail alamat toko..."
                multiline={true}
                numberOfLines={3}
                value={formData.alamat}
                onChangeText={(text) => setFormData({...formData, alamat: text})}
              />
            </View>
          </View>

        </View>

        <TouchableOpacity 
          style={styles.submitButton}
          onPress={handleSimpanToko}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <FontAwesome name="save" size={20} color="#fff" style={{ marginRight: 10 }} />
              <Text style={styles.submitButtonText}>Simpan Data Toko</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6', padding: 20 },
  header: { alignItems: 'center', marginVertical: 30 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#1f2937', marginTop: 15 },
  headerSubtitle: { fontSize: 14, color: '#6b7280', textAlign: 'center', marginTop: 5, paddingHorizontal: 20 },
  
  formCard: { 
    backgroundColor: '#fff', borderRadius: 16, padding: 20, 
    elevation: 2, marginBottom: 25
  },
  
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 8 },
  inputWrapper: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#f9fafb', 
    borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, paddingHorizontal: 15
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, paddingVertical: 12, fontSize: 15, color: '#1f2937' },
  
  submitButton: { 
    flexDirection: 'row', backgroundColor: '#10b981', padding: 16, 
    borderRadius: 12, alignItems: 'center', justifyContent: 'center', elevation: 2 
  },
  submitButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});