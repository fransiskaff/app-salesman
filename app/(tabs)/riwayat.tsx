import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, FlatList, TouchableOpacity, 
  ActivityIndicator, Modal, ScrollView, Alert 
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import axios from 'axios';
// 1. IMPORT ASYNC STORAGE UNTUK MOBILE
import AsyncStorage from '@react-native-async-storage/async-storage';

// --- INTERFACE DATA ---
interface ItemNota {
  nama_produk: string;
  qty: number;
  harga_satuan: number;
  subtotal: number;
}

interface Transaksi {
  id: number;
  kode_nota: string;
  nama_toko: string;
  tanggal: string;
  total_item: number;
  total_harga: number;
  items: ItemNota[]; 
}

export default function RiwayatPenjualanScreen() {
  const [riwayat, setRiwayat] = useState<Transaksi[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // State untuk Modal Nota
  const [isNotaVisible, setIsNotaVisible] = useState(false);
  const [selectedNota, setSelectedNota] = useState<Transaksi | null>(null);

  // 2. UBAH LOCALHOST MENJADI IP ADDRESS
  const baseUrl = "http://10.12.9.236:8000"; 

  useEffect(() => {
    fetchRiwayat();
  }, []);

  const fetchRiwayat = async () => {
    setIsLoading(true);
    try {
      // 3. GUNAKAN ASYNC STORAGE UNTUK MENGAMBIL TOKEN
      const token = await AsyncStorage.getItem('mobile_token');
      
      if (!token) {
        Alert.alert('Sesi Tidak Valid', 'Silakan login ulang.');
        return;
      }

      const response = await axios.get(`${baseUrl}/api/transaksi/riwayat`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }
      });
      
      const data = Array.isArray(response.data) ? response.data : response.data.data || [];
      setRiwayat(data);
    } catch (error) {
      console.error("Gagal menarik data riwayat:", error);
      
      // DUMMY DATA JIKA KONEKSI GAGAL ATAU API BELUM SIAP
      setRiwayat([
        {
          id: 1, kode_nota: 'TRX-260605-001', nama_toko: 'Toko Surya', tanggal: '05 Jun 2026 14:30', total_item: 110, total_harga: 550000,
          items: [
            { nama_produk: 'Biskuit Coklat Lumer', qty: 100, harga_satuan: 5000, subtotal: 500000 },
            { nama_produk: 'Biskuit ABC', qty: 10, harga_satuan: 5000, subtotal: 50000 }
          ]
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const bukaNota = (transaksi: Transaksi) => {
    setSelectedNota(transaksi);
    setIsNotaVisible(true);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Riwayat Penjualan</Text>
      </View>

      {isLoading ? (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#10b981" />
          <Text style={{ marginTop: 10, color: '#6b7280' }}>Memuat riwayat...</Text>
        </View>
      ) : (
        <FlatList
          data={riwayat}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => bukaNota(item)}>
              <View style={styles.cardHeader}>
                <Text style={styles.kodeNota}>{item.kode_nota}</Text>
                <Text style={styles.tanggal}>{item.tanggal}</Text>
              </View>
              <Text style={styles.namaToko}><FontAwesome name="building-o" /> {item.nama_toko}</Text>
              
              <View style={styles.cardFooter}>
                <Text style={styles.totalItem}>{item.total_item} Barang</Text>
                <Text style={styles.totalHarga}>Rp {item.total_harga.toLocaleString('id-ID')}</Text>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.centerContent}>
              <FontAwesome name="folder-open-o" size={50} color="#d1d5db" />
              <Text style={{ marginTop: 10, color: '#9ca3af' }}>Belum ada transaksi.</Text>
            </View>
          }
        />
      )}

      {/* ==========================================
          MODAL DESAIN NOTA (STRUK THERMAL / PDF) 
          ========================================== */}
      <Modal visible={isNotaVisible} animationType="fade" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.notaContainer}>
            
            {/* Header Nota */}
            <View style={styles.notaHeader}>
              <Text style={styles.notaBrand}>PT XYZ DISTRIBUSI</Text>
              <Text style={styles.notaSubText}>Jl. Contoh Alamat No. 123, Kota Sidoarjo</Text>
              <Text style={styles.notaSubText}>Telp: 0812-3456-7890</Text>
              <View style={styles.notaDivider} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {selectedNota && (
                <>
                  <View style={styles.notaInfo}>
                    <Text style={styles.notaText}>No   : {selectedNota.kode_nota}</Text>
                    <Text style={styles.notaText}>Tgl  : {selectedNota.tanggal}</Text>
                    <Text style={styles.notaText}>Toko : {selectedNota.nama_toko}</Text>
                  </View>
                  <View style={styles.notaDividerDashed} />

                  {/* Daftar Item */}
                  {selectedNota.items && selectedNota.items.map((item, index) => (
                    <View key={index} style={styles.notaItemRow}>
                      <Text style={styles.notaItemName}>{item.nama_produk}</Text>
                      <View style={styles.notaItemDetail}>
                        <Text style={styles.notaText}>{item.qty} x {item.harga_satuan ? item.harga_satuan.toLocaleString('id-ID') : 0}</Text>
                        <Text style={styles.notaText}>Rp {item.subtotal ? item.subtotal.toLocaleString('id-ID') : 0}</Text>
                      </View>
                    </View>
                  ))}
                  
                  <View style={styles.notaDividerDashed} />
                  
                  {/* Total Pembayaran */}
                  <View style={styles.notaTotalRow}>
                    <Text style={styles.notaTotalText}>TOTAL</Text>
                    <Text style={styles.notaTotalValue}>Rp {selectedNota.total_harga ? selectedNota.total_harga.toLocaleString('id-ID') : 0}</Text>
                  </View>
                </>
              )}

              <View style={styles.notaFooter}>
                <Text style={styles.notaSubText}>Terima kasih atas kerja sama Anda!</Text>
                <Text style={styles.notaSubText}>Barang yang sudah dibeli tidak dapat ditukar.</Text>
              </View>
            </ScrollView>

            {/* Tombol Tutup / Share */}
            <View style={styles.notaActionRow}>
              <TouchableOpacity style={styles.closeBtn} onPress={() => setIsNotaVisible(false)}>
                <Text style={styles.closeBtnText}>Tutup</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.shareBtn} onPress={() => alert('Fitur cetak/share PDF segera hadir!')}>
                <FontAwesome name="share-alt" size={16} color="#fff" style={{ marginRight: 8 }} />
                <Text style={styles.shareBtnText}>Bagikan</Text>
              </TouchableOpacity>
            </View>

          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6', padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, marginTop: 10 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#1f2937' },
  refreshBtn: { padding: 10, backgroundColor: '#d1fae5', borderRadius: 8 },
  centerContent: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 },
  
  // Card Riwayat
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 15, elevation: 2, borderWidth: 1, borderColor: '#e5e7eb' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  kodeNota: { fontWeight: 'bold', color: '#3b82f6' },
  tanggal: { color: '#6b7280', fontSize: 12 },
  namaToko: { fontSize: 16, fontWeight: '600', color: '#1f2937', marginBottom: 12 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#f3f4f6', paddingTop: 10 },
  totalItem: { color: '#4b5563' },
  totalHarga: { fontWeight: 'bold', color: '#10b981', fontSize: 16 },

  // Desain Nota
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  notaContainer: { backgroundColor: '#fff', width: '100%', maxHeight: '85%', borderRadius: 8, padding: 20, elevation: 5 },
  notaHeader: { alignItems: 'center', marginBottom: 10 },
  notaBrand: { fontSize: 18, fontWeight: 'bold', color: '#000', marginBottom: 4 },
  notaSubText: { fontSize: 12, color: '#666', textAlign: 'center' },
  notaDivider: { width: '100%', height: 2, backgroundColor: '#000', marginVertical: 10 },
  notaDividerDashed: { width: '100%', height: 1, marginVertical: 10, borderWidth: 1, borderColor: '#000', borderStyle: 'dashed', borderRadius: 1 },
  
  notaInfo: { marginBottom: 5 },
  notaText: { fontSize: 13, color: '#000', fontFamily: 'monospace', marginBottom: 2 },
  
  notaItemRow: { marginBottom: 10 },
  notaItemName: { fontSize: 13, color: '#000', fontFamily: 'monospace', fontWeight: 'bold' },
  notaItemDetail: { flexDirection: 'row', justifyContent: 'space-between', paddingLeft: 10 },
  
  notaTotalRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 5, marginBottom: 20 },
  notaTotalText: { fontSize: 16, fontWeight: 'bold', color: '#000' },
  notaTotalValue: { fontSize: 16, fontWeight: 'bold', color: '#000' },
  
  notaFooter: { alignItems: 'center', marginVertical: 20 },
  
  notaActionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  closeBtn: { flex: 1, backgroundColor: '#f3f4f6', padding: 12, borderRadius: 8, alignItems: 'center', marginRight: 10 },
  closeBtnText: { color: '#4b5563', fontWeight: 'bold' },
  shareBtn: { flex: 1, flexDirection: 'row', backgroundColor: '#3b82f6', padding: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  shareBtnText: { color: '#fff', fontWeight: 'bold' }
});