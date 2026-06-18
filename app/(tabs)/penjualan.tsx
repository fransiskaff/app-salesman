import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, FlatList, 
  Alert, ActivityIndicator, Modal, TextInput, ScrollView 
} from 'react-native';
import axios from 'axios';
import { FontAwesome } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Toko {
  id: string | number;
  id_toko?: string | number;
  nama_toko: string;
}

interface Produk {
  id: number;
  nama_produk: string;
  sku?: string;
}

export default function PenjualanScreen() {
  const [tokoList, setTokoList] = useState<Toko[]>([]);
  const [filteredToko, setFilteredToko] = useState<Toko[]>([]);
  const [produkList, setProdukList] = useState<Produk[]>([]);
  const [filteredProduk, setFilteredProduk] = useState<Produk[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [selectedToko, setSelectedToko] = useState<Toko | null>(null);
  const [keranjang, setKeranjang] = useState<{ id_produk: number; nama: string; qty: number }[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [searchTokoInput, setSearchTokoInput] = useState('');
  const [searchProdukInput, setSearchProdukInput] = useState('');

  const baseUrl = "http://10.12.9.236:8000"; 

  useEffect(() => {
    fetchMasterData();
  }, []);

  const fetchMasterData = async () => {
    setIsLoading(true);
    try {
      const token = await AsyncStorage.getItem('mobile_token');
      if (!token) {
        Alert.alert('Sesi Tidak Valid', 'Silakan login ulang.');
        return;
      }
      const config = { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } };

      const [resToko, resProduk] = await Promise.all([
        axios.get(`${baseUrl}/api/toko`, config),
        axios.get(`${baseUrl}/api/produk`, config)
      ]);

      const dataToko = Array.isArray(resToko.data) ? resToko.data : resToko.data.data || [];
      const dataProduk = Array.isArray(resProduk.data) ? resProduk.data : resProduk.data.data || [];

      setTokoList(dataToko);
      setFilteredToko(dataToko);
      setProdukList(dataProduk);
      setFilteredProduk(dataProduk);
    } catch (error: any) {
      Alert.alert('Error', 'Gagal memuat data. Cek koneksi.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchToko = (text: string) => {
    setSearchTokoInput(text);
    setFilteredToko(tokoList.filter(toko => toko.nama_toko.toLowerCase().includes(text.toLowerCase())));
  };

  const handleSearchProduk = (text: string) => {
    setSearchProdukInput(text);
    setFilteredProduk(produkList.filter(p => p.nama_produk.toLowerCase().includes(text.toLowerCase())));
  };

  const handleSelectToko = (toko: Toko) => {
    setSelectedToko(toko);
    setIsModalVisible(false);
    setSearchTokoInput('');
    setFilteredToko(tokoList);
  };

  const tambahKeKeranjang = (produk: Produk) => {
    if (!selectedToko) { Alert.alert('Tunggu Dulu', 'Pilih Toko Tujuan terlebih dahulu!'); return; }
    setKeranjang((prev) => {
      const ada = prev.find((item) => item.id_produk === produk.id);
      return ada ? prev.map((item) => item.id_produk === produk.id ? { ...item, qty: item.qty + 1 } : item)
                 : [...prev, { id_produk: produk.id, nama: produk.nama_produk, qty: 1 }];
    });
  };

  const kurangiDariKeranjang = (idProduk: number) => {
    setKeranjang((prev) => prev.map(item => item.id_produk === idProduk ? { ...item, qty: item.qty - 1 } : item).filter(item => item.qty > 0));
  };

  const ubahQtyManual = (idProduk: number, teksQty: string) => {
    const parsedQty = parseInt(teksQty.replace(/[^0-9]/g, ''), 10) || 0;
    setKeranjang(prev => prev.map(item => item.id_produk === idProduk ? { ...item, qty: parsedQty } : item));
  };

  const kirimTransaksi = async () => {
    if (!selectedToko) return;
    const keranjangValid = keranjang.filter(item => item.qty > 0);
    if (keranjangValid.length === 0) return;

    setIsSubmitting(true);
    try {
      const token = await AsyncStorage.getItem('mobile_token');
      const payload = {
        id_toko: selectedToko.id_toko || selectedToko.id,
        keranjang: keranjangValid.map(item => ({ id_produk: item.id_produk, qty: item.qty }))
      };

      await axios.post(`${baseUrl}/api/transaksi`, payload, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }
      });

      Alert.alert('Sukses', 'Transaksi berhasil dikirim!');
      setKeranjang([]); 
      setSelectedToko(null);
    } catch (error: any) {
      // PERBAIKAN: Menampilkan pesan error asli dari server
      const pesanError = error.response?.data?.message || 'Terjadi kesalahan tidak terduga.';
      Alert.alert('Gagal', pesanError);
      console.log("Error Detail:", error.response?.data);
    } finally {
      setIsSubmitting(false);
    }
};

  if (isLoading) return <View style={[styles.container, { justifyContent: 'center' }]}><ActivityIndicator size="large" color="#10b981" /></View>;

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Catat Barang Keluar</Text>
      <TouchableOpacity style={styles.dropdownSelector} onPress={() => setIsModalVisible(true)}>
        <Text style={!selectedToko && { color: '#9ca3af' }}>{selectedToko ? selectedToko.nama_toko : "Pilih Toko Tujuan..."}</Text>
      </TouchableOpacity>

      <ScrollView style={{ flex: 1 }}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pilih Barang</Text>
          <TextInput style={styles.searchInput} placeholder="Cari barang..." value={searchProdukInput} onChangeText={handleSearchProduk} />
          {filteredProduk.map((item) => (
            <View key={item.id} style={styles.productRow}>
              <Text style={styles.productName}>{item.nama_produk}</Text>
              <TouchableOpacity style={styles.addButton} onPress={() => tambahKeKeranjang(item)}><Text style={styles.addButtonText}>+ Tambah</Text></TouchableOpacity>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Keranjang</Text>
          {keranjang.map((item) => (
            <View key={item.id_produk} style={styles.cartItem}>
              <Text style={styles.cartItemName}>{item.nama}</Text>
              <View style={styles.qtyControlBox}>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => kurangiDariKeranjang(item.id_produk)}><FontAwesome name="minus" size={12} /></TouchableOpacity>
                <TextInput style={styles.qtyInput} keyboardType="numeric" value={item.qty.toString()} onChangeText={(t) => ubahQtyManual(item.id_produk, t)} />
                <TouchableOpacity style={styles.qtyBtn} onPress={() => tambahKeKeranjang({ id: item.id_produk, nama_produk: item.nama })}><FontAwesome name="plus" size={12} /></TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <TouchableOpacity style={styles.submitButton} onPress={kirimTransaksi} disabled={isSubmitting}>
        {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitButtonText}>Kirim Transaksi</Text>}
      </TouchableOpacity>

      <Modal visible={isModalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TextInput style={styles.modalInput} placeholder="Cari Toko..." value={searchTokoInput} onChangeText={handleSearchToko} />
            <FlatList data={filteredToko} keyExtractor={(item) => item.id.toString()} renderItem={({ item }) => (
              <TouchableOpacity style={styles.tokoItem} onPress={() => handleSelectToko(item)}><Text>{item.nama_toko}</Text></TouchableOpacity>
            )} />
            <TouchableOpacity onPress={() => setIsModalVisible(false)}><Text style={{textAlign: 'center', marginTop: 10}}>Tutup</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f3f4f6' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#1f2937' },
  dropdownSelector: { backgroundColor: '#fff', borderRadius: 8, padding: 15, borderWidth: 1, borderColor: '#d1d5db', marginBottom: 20 },
  section: { backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  searchInput: { backgroundColor: '#f9fafb', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 10 },
  productRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  productName: { fontSize: 15, flex: 1 },
  addButton: { backgroundColor: '#10b981', padding: 8, borderRadius: 8 },
  addButtonText: { color: '#fff', fontWeight: 'bold' },
  cartItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 10, backgroundColor: '#ecfdf5', borderRadius: 8, marginBottom: 5 },
  cartItemName: { fontSize: 15, flex: 1 },
  qtyControlBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#d1fae5', borderRadius: 8 },
  qtyBtn: { padding: 10 },
  qtyInput: { width: 40, textAlign: 'center', fontSize: 16, fontWeight: 'bold' },
  submitButton: { backgroundColor: '#3b82f6', padding: 16, borderRadius: 12, alignItems: 'center' },
  submitButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', padding: 20, borderRadius: 12 },
  modalInput: { borderWidth: 1, borderColor: '#d1d5db', padding: 10, borderRadius: 8, marginBottom: 10 },
  tokoItem: { paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' }
});