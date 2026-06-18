import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Alert 
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function BerandaScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [userName, setUserName] = useState("Memuat...");
  const [rekomendasi, setRekomendasi] = useState<{ nama_produk: string } | null>(null);

  const [summary, setSummary] = useState({
    omzet_hari_ini: 0,
    barang_keluar: 0,
    total_transaksi: 0
  });

  const baseUrl = "http://10.12.9.236:8000";

  const fetchBerandaData = async () => {
    setRefreshing(true);
    try {
      const token = await AsyncStorage.getItem('mobile_token');
      if (!token) {
        router.replace('/');
        return;
      }

      const config = { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } };

      const userRes = await axios.get(`${baseUrl}/api/user`, config);
      setUserName(userRes.data.nama_lengkap || userRes.data.name || "Salesman");

      const riwayatRes = await axios.get(`${baseUrl}/api/transaksi/riwayat`, config);
      const riwayatData = Array.isArray(riwayatRes.data) ? riwayatRes.data : (riwayatRes.data.data || []);

      let totalOmzet = 0;
      let totalBarang = 0;
      let jumlahTransaksi = riwayatData.length;

      riwayatData.forEach((trx: any) => {
        totalOmzet += Number(trx.total_harga || 0);
        totalBarang += Number(trx.total_item || 0);
      });

      setSummary({
        omzet_hari_ini: totalOmzet,
        barang_keluar: totalBarang,
        total_transaksi: jumlahTransaksi
      });

    } catch (error) {
      console.error("Gagal memuat data beranda", error);
    } finally {
      setRefreshing(false);
    }
  };

  const fetchRekomendasi = async () => {
    try {
      const token = await AsyncStorage.getItem('mobile_token');
      const res = await axios.get(`${baseUrl}/api/rekomendasi`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data && res.data.length > 0) {
        setRekomendasi(res.data[0]); 
      }
    } catch (error) {
      console.error("Gagal ambil rekomendasi AI", error);
    }
  };

  useEffect(() => {
    fetchBerandaData();
    fetchRekomendasi();
  }, []);

  return (
    <ScrollView 
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={fetchBerandaData} colors={['#10b981']} />
      }
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Selamat Pagi,</Text>
          <Text style={styles.userName}>{userName} 👋</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Ringkasan Hari Ini</Text>
      <View style={styles.summaryContainer}>
        <View style={[styles.summaryCard, { backgroundColor: '#10b981' }]}>
          <FontAwesome name="money" size={24} color="#fff" style={{ opacity: 0.8 }} />
          <Text style={styles.summaryValueLight}>Rp {summary.omzet_hari_ini.toLocaleString('id-ID')}</Text>
          <Text style={styles.summaryLabelLight}>Omzet Penjualan</Text>
        </View>
        
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCardSmall, { marginRight: 10 }]}>
            <FontAwesome name="cubes" size={20} color="#3b82f6" />
            <Text style={styles.summaryValueDark}>{summary.barang_keluar}</Text>
            <Text style={styles.summaryLabelDark}>Barang Keluar</Text>
          </View>
          <View style={[styles.summaryCardSmall, { marginLeft: 10 }]}>
            <FontAwesome name="shopping-bag" size={20} color="#f59e0b" />
            <Text style={styles.summaryValueDark}>{summary.total_transaksi}</Text>
            <Text style={styles.summaryLabelDark}>Total Transaksi</Text>
          </View>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Akses Cepat</Text>
      <View style={styles.quickActionsContainer}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/penjualan')}>
          <View style={[styles.actionIconBg, { backgroundColor: '#d1fae5' }]}>
            <FontAwesome name="shopping-cart" size={22} color="#10b981" />
          </View>
          <Text style={styles.actionText}>Transaksi Baru</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/toko')}>
          <View style={[styles.actionIconBg, { backgroundColor: '#e0e7ff' }]}>
            <FontAwesome name="map-marker" size={22} color="#4f46e5" />
          </View>
          <Text style={styles.actionText}>Toko Baru</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/riwayat')}>
          <View style={[styles.actionIconBg, { backgroundColor: '#fef3c7' }]}>
            <FontAwesome name="history" size={22} color="#d97706" />
          </View>
          <Text style={styles.actionText}>Cetak Nota</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/katalog')}>
          <View style={[styles.actionIconBg, { backgroundColor: '#fee2e2' }]}>
            <FontAwesome name="dropbox" size={22} color="#ef4444" />
          </View>
          <Text style={styles.actionText}>Cek Stok</Text>
        </TouchableOpacity>
      </View>

      {rekomendasi ? (
        <View style={styles.smartWidget}>
          <View style={styles.widgetHeader}>
            <FontAwesome name="magic" size={18} color="#10b981" />
            <Text style={styles.widgetTitle}>Fokus Rekomendasi AI</Text>
          </View>
          <Text style={styles.widgetSubtitle}>Barang dengan potensi laku tertinggi hari ini:</Text>
          <View style={styles.widgetItemRow}>
            <FontAwesome name="star" size={16} color="#f59e0b" style={{ marginRight: 10 }} />
            <Text style={styles.widgetItemText}>{rekomendasi.nama_produk}</Text>
            <TouchableOpacity 
              style={styles.widgetAction} 
              onPress={() => router.push({ pathname: '/penjualan', params: { produk: rekomendasi.nama_produk }})}
            >
              <Text style={styles.widgetActionText}>Jual</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.smartWidget}>
          <Text style={styles.widgetSubtitle}>Memuat rekomendasi AI...</Text>
        </View>
      )}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb', paddingHorizontal: 20 },
  header: { flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center', marginTop: 30, marginBottom: 25 },
  greeting: { fontSize: 14, color: '#6b7280', marginBottom: 2 },
  userName: { fontSize: 24, fontWeight: 'bold', color: '#1f2937' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#374151', marginBottom: 15, marginTop: 10 },
  summaryContainer: { marginBottom: 25 },
  summaryCard: { padding: 20, borderRadius: 16, marginBottom: 15, elevation: 3 },
  summaryValueLight: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginTop: 10 },
  summaryLabelLight: { fontSize: 14, color: '#ecfdf5', marginTop: 4 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryCardSmall: { flex: 1, backgroundColor: '#fff', padding: 15, borderRadius: 12, elevation: 1 },
  summaryValueDark: { fontSize: 20, fontWeight: 'bold', color: '#1f2937', marginTop: 8 },
  summaryLabelDark: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  quickActionsContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30, flexWrap: 'wrap' },
  actionBtn: { alignItems: 'center', width: '22%' },
  actionIconBg: { width: 55, height: 55, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  actionText: { fontSize: 11, color: '#4b5563', textAlign: 'center', fontWeight: '500' },
  smartWidget: { backgroundColor: '#fff', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: '#e5e7eb', elevation: 1 },
  widgetHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  widgetTitle: { fontSize: 16, fontWeight: 'bold', color: '#10b981', marginLeft: 8 },
  widgetSubtitle: { fontSize: 13, color: '#6b7280', marginBottom: 15 },
  widgetItemRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f3f4f6', padding: 12, borderRadius: 10 },
  widgetItemText: { flex: 1, fontSize: 14, fontWeight: '600', color: '#1f2937' },
  widgetAction: { backgroundColor: '#10b981', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  widgetActionText: { color: '#fff', fontSize: 12, fontWeight: 'bold' }
});