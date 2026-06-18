import { FontAwesome } from "@expo/vector-icons";
import axios from "axios";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
// 1. IMPORT ASYNC STORAGE UNTUK MOBILE
import AsyncStorage from '@react-native-async-storage/async-storage';

interface HasilRekomendasi {
  cluster: string;
  rekomendasi: string[];
  source?: string;
}

interface Toko {
  id: string | number;
  id_toko?: string | number;
  nama_toko: string;
}

export default function RekomendasiScreen() {
  const [isLoading, setIsLoading] = useState(false);
  const [hasilData, setHasilData] = useState<HasilRekomendasi | null>(null);

  // State untuk Master Toko & Dropdown Modal
  const [tokoList, setTokoList] = useState<Toko[]>([]);
  const [filteredToko, setFilteredToko] = useState<Toko[]>([]);
  const [selectedToko, setSelectedToko] = useState<Toko | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [searchTokoInput, setSearchTokoInput] = useState("");

  const baseUrl = "http://10.12.9.236:8000";

  useEffect(() => {
    fetchDaftarToko();
  }, []);

  const fetchDaftarToko = async () => {
    try {
      const token = await AsyncStorage.getItem("mobile_token");
      if (!token) {
        Alert.alert("Sesi Tidak Valid", "Silakan login ulang.");
        return;
      }

      const response = await axios.get(`${baseUrl}/api/toko`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });
      // Pastikan data yang masuk adalah array
      const data = Array.isArray(response.data)
        ? response.data
        : response.data.data || [];
      setTokoList(data);
      setFilteredToko(data);
    } catch (error) {
      console.error("Gagal menarik data toko:", error);
    }
  };

  // 2. Logika pencarian di dalam Pop-up Modal
  const handleSearchToko = (text: string) => {
    setSearchTokoInput(text);
    if (text) {
      const filtered = tokoList.filter((toko) =>
        (toko.nama_toko || "").toLowerCase().includes(text.toLowerCase()),
      );
      setFilteredToko(filtered);
    } else {
      setFilteredToko(tokoList);
    }
  };

  // 3. Saat toko dipilih dari daftar
  const handleSelectToko = (toko: Toko) => {
    setSelectedToko(toko);
    setIsModalVisible(false);
    setSearchTokoInput("");
    setFilteredToko(tokoList);

    // Otomatis langsung cari rekomendasi berdasarkan ID toko tersebut
    cariRekomendasiToko(toko.id_toko || toko.id);
  };

  // 4. Tarik data AI K-Means
  const cariRekomendasiToko = async (idToko: string | number) => {
    setIsLoading(true);
    setHasilData(null);

    try {
      // 4. GUNAKAN ASYNC STORAGE JUGA DI SINI
      const token = await AsyncStorage.getItem("mobile_token");
      const response = await axios.get(`${baseUrl}/api/rekomendasi/${idToko}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      setHasilData(response.data);
    } catch (error: any) {
      if (error.response?.status === 404) {
        Alert.alert(
          "Belum Ada Riwayat",
          "Toko ini belum memiliki riwayat transaksi yang cukup untuk dianalisis.",
        );
      } else {
        Alert.alert(
          "Gagal Koneksi",
          "Tidak dapat terhubung ke server Laravel. Pastikan IP server benar.",
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Tombol Pemilih Toko (Mirip Dropdown) */}
      <Text style={styles.label}>Pilih Toko Tujuan:</Text>
      <TouchableOpacity
        style={styles.dropdownSelector}
        onPress={() => setIsModalVisible(true)}
      >
        <FontAwesome
          name="building-o"
          size={18}
          color="#6b7280"
          style={styles.searchIcon}
        />
        <Text
          style={[styles.dropdownText, !selectedToko && { color: "#9ca3af" }]}
        >
          {selectedToko
            ? selectedToko.nama_toko
            : "Ketuk untuk mencari nama toko..."}
        </Text>
        <FontAwesome name="angle-down" size={20} color="#6b7280" />
      </TouchableOpacity>

      {/* Tampilan Saat Loading */}
      {isLoading && (
        <View style={styles.contentBox}>
          <ActivityIndicator size="large" color="#10b981" />
          <Text style={styles.loadingText}>
            Menganalisis matriks K-Means...
          </Text>
        </View>
      )}

      {/* Tampilan Hasil Rekomendasi */}
      {!isLoading && hasilData && (
        <View style={styles.resultContainer}>
          <View style={styles.headerResult}>
            <Text style={styles.resultTitle}>Hasil Analisis AI</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{hasilData.cluster}</Text>
            </View>
          </View>

          {hasilData.source && (
            <Text style={styles.fallbackText}>
              * Sumber: {hasilData.source}
            </Text>
          )}

          <Text style={styles.subtitle}>
            Produk yang paling mungkin dibeli selanjutnya:
          </Text>

          <FlatList
            data={hasilData.rekomendasi}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item }) => (
              <View style={styles.itemRow}>
                <FontAwesome
                  name="star"
                  size={16}
                  color="#fbbf24"
                  style={{ marginRight: 10 }}
                />
                <Text style={styles.itemName}>{item}</Text>
              </View>
            )}
            ListEmptyComponent={
              <Text style={styles.emptyText}>
                Tidak ada rekomendasi khusus saat ini.
              </Text>
            }
          />
        </View>
      )}

      {/* Tampilan Awal (Kosong) */}
      {!isLoading && !hasilData && (
        <View style={styles.contentBox}>
          <FontAwesome name="magic" size={40} color="#d1d5db" />
          <Text style={styles.emptyText}>
            Pilih toko di atas untuk melihat rekomendasi cerdas dari AI.
          </Text>
        </View>
      )}

      {/* --- MODAL PENCARIAN TOKO --- */}
      <Modal visible={isModalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Cari Nama Toko</Text>
              <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                <FontAwesome name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalSearchBox}>
              <FontAwesome
                name="search"
                size={18}
                color="#9ca3af"
                style={{ marginRight: 10 }}
              />
              <TextInput
                style={styles.modalInput}
                placeholder="Ketik nama toko..."
                value={searchTokoInput}
                onChangeText={handleSearchToko}
                autoFocus={true}
              />
            </View>

            <FlatList
              data={filteredToko}
              keyExtractor={(item, index) =>
                (item.id_toko || item.id || index).toString()
              }
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.tokoItem}
                  onPress={() => handleSelectToko(item)}
                >
                  <FontAwesome
                    name="map-marker"
                    size={18}
                    color="#10b981"
                    style={{ marginRight: 15 }}
                  />
                  <Text style={styles.tokoItemText}>{item.nama_toko}</Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={styles.emptyText}>Toko tidak ditemukan.</Text>
              }
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f3f4f6" },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#374151",
    marginBottom: 8,
  },
  dropdownSelector: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderWidth: 1,
    borderColor: "#d1d5db",
    marginBottom: 20,
  },
  searchIcon: { marginRight: 10 },
  dropdownText: { flex: 1, fontSize: 16, color: "#1f2937" },

  contentBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    borderStyle: "dashed",
    borderWidth: 2,
    borderColor: "#e5e7eb",
    padding: 20,
  },
  loadingText: { marginTop: 15, color: "#6b7280" },
  emptyText: {
    marginTop: 15,
    fontSize: 15,
    color: "#6b7280",
    textAlign: "center",
  },

  resultContainer: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    elevation: 2,
  },
  headerResult: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  resultTitle: { fontSize: 18, fontWeight: "bold", color: "#1f2937" },
  badge: {
    backgroundColor: "#d1fae5",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  badgeText: { color: "#047857", fontSize: 12, fontWeight: "bold" },
  fallbackText: {
    fontSize: 12,
    color: "#fbbf24",
    fontStyle: "italic",
    marginBottom: 10,
  },
  subtitle: { fontSize: 14, color: "#4b5563", marginBottom: 15 },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f9fafb",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#f3f4f6",
  },
  itemName: { fontSize: 15, fontWeight: "500", color: "#374151" },

  // Styling Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  modalTitle: { fontSize: 18, fontWeight: "bold", color: "#1f2937" },
  modalSearchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f3f4f6",
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginBottom: 15,
  },
  modalInput: { flex: 1, fontSize: 16, color: "#1f2937" },
  tokoItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  tokoItemText: { fontSize: 16, color: "#374151", flex: 1 },
});