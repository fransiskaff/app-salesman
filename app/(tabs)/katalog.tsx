import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, FlatList, TextInput, 
  TouchableOpacity, ActivityIndicator, RefreshControl, Alert 
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// --- INTERFACE DATA ---
interface Produk {
  id: number;
  nama_produk: string;
  kategori: string;
  harga_jual: number;
  stok_fisik: number;
}

export default function KatalogStokScreen() {
  const [produk, setProduk] = useState<Produk[]>([]);
  const [filteredProduk, setFilteredProduk] = useState<Produk[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const baseUrl = "http://10.12.9.236:8000";

  const fetchKatalog = async () => {
    try {
      setIsLoading(true);
      const token = await AsyncStorage.getItem('mobile_token');
      if (!token) {
        Alert.alert("Sesi Tidak Valid", "Silakan login ulang.");
        return;
      }

      const response = await axios.get(`${baseUrl}/api/produk`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }
      });
      
      // Ambil data (sesuaikan dengan struktur response Laravel Anda)
      const data = Array.isArray(response.data) ? response.data : (response.data.data || []);
      setProduk(data);
      setFilteredProduk(data);

    } catch (error) {
      console.error("Gagal menarik data produk:", error);
      Alert.alert("Gagal", "Tidak dapat mengambil data dari server. Pastikan server Laravel aktif.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchKatalog();
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchKatalog();
  };

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    if (text) {
      const filtered = produk.filter(item => {
        const nama = item.nama_produk || '';
        const kategori = item.kategori || '';
        
        return nama.toLowerCase().includes(text.toLowerCase()) ||
               kategori.toLowerCase().includes(text.toLowerCase());
      });
      setFilteredProduk(filtered);
    } else {
      setFilteredProduk(produk);
    }
  };

  const renderItem = ({ item }: { item: Produk }) => {
    // Gunakan stok_fisik
    const isOutOfStock = item.stok_fisik <= 0;
    const isLowStock = item.stok_fisik > 0 && item.stok_fisik < 50;

    return (
      <View style={styles.card}>
        <View style={[styles.stockBadge, 
          isOutOfStock ? styles.bgDanger : isLowStock ? styles.bgWarning : styles.bgSuccess
        ]}>
          <Text style={styles.stockBadgeText}>
            {isOutOfStock ? 'Habis' : `Stok: ${item.stok_fisik}`}
          </Text>
        </View>

        <View style={styles.iconContainer}>
          <FontAwesome name="dropbox" size={40} color={isOutOfStock ? "#d1d5db" : "#3b82f6"} />
        </View>

        <Text style={styles.kategoriText}>{item.kategori}</Text>
        <Text style={styles.namaProduk} numberOfLines={2}>{item.nama_produk}</Text>
        <Text style={styles.hargaText}>Rp {item.harga_jual ? item.harga_jual.toLocaleString('id-ID') : '0'}</Text>
      </View>
    );
  };
  return (
    <View style={styles.container}>
      
      {/* HEADER & PENCARIAN */}
      <View style={styles.headerContainer}>
        <Text style={styles.headerTitle}>Katalog & Inventaris</Text>
        <Text style={styles.headerSubtitle}>Cek ketersediaan barang di gudang secara real-time.</Text>
        
        <View style={styles.searchBox}>
          <FontAwesome name="search" size={18} color="#9ca3af" style={styles.searchIcon} />
          <TextInput 
            style={styles.searchInput}
            placeholder="Cari nama barang atau kategori..."
            value={searchQuery}
            onChangeText={handleSearch}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <FontAwesome name="times-circle" size={18} color="#9ca3af" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* DAFTAR BARANG */}
      {isLoading ? (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#10b981" />
          <Text style={{ marginTop: 10, color: '#6b7280' }}>Memuat data gudang...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredProduk}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          numColumns={2}
          contentContainerStyle={styles.listContainer}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} colors={['#10b981']} />
          }
          ListEmptyComponent={
            <View style={styles.centerContent}>
              <FontAwesome name="folder-open-o" size={50} color="#d1d5db" />
              <Text style={{ marginTop: 10, color: '#9ca3af' }}>Barang tidak ditemukan.</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  
  headerContainer: { backgroundColor: '#10b981', padding: 20, paddingTop: 40, borderBottomLeftRadius: 20, borderBottomRightRadius: 20, elevation: 4 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  headerSubtitle: { fontSize: 13, color: '#ecfdf5', marginTop: 4, marginBottom: 20 },
  
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 15, paddingVertical: 10 },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 15, color: '#1f2937' },

  listContainer: { padding: 15, paddingBottom: 30 },
  row: { justifyContent: 'space-between', marginBottom: 15 },
  
  card: { 
    width: '48%', backgroundColor: '#fff', borderRadius: 12, padding: 15, 
    elevation: 2, position: 'relative', borderWidth: 1, borderColor: '#f3f4f6' 
  },
  
  stockBadge: { position: 'absolute', top: 10, right: 10, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, zIndex: 1 },
  bgSuccess: { backgroundColor: '#d1fae5' },
  bgWarning: { backgroundColor: '#fef3c7' },
  bgDanger: { backgroundColor: '#fee2e2' },
  stockBadgeText: { fontSize: 10, fontWeight: 'bold', color: '#1f2937' },
  
  iconContainer: { alignItems: 'center', marginVertical: 15 },
  
  kategoriText: { fontSize: 10, color: '#6b7280', textTransform: 'uppercase', marginBottom: 4 },
  namaProduk: { fontSize: 14, fontWeight: 'bold', color: '#1f2937', marginBottom: 8, minHeight: 40 },
  hargaText: { fontSize: 14, fontWeight: '900', color: '#10b981' },
  
  centerContent: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 }
});