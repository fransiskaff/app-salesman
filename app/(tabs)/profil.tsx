import { FontAwesome } from "@expo/vector-icons";
import axios from "axios";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from "react-native";
// 1. WAJIB MENGGUNAKAN ASYNCSTORAGE UNTUK MOBILE
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get("window");

// 2. TIPE DATA AREA SUDAH DIHAPUS (Sesuai revisi database)
type ProfilState = {
  id: string | number;
  nama_lengkap: string;
  email: string;
  target_bulanan: number;
  total_pencapaian: number;
};

export default function ProfilScreen() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<ProfilState>({
    id: "-",
    nama_lengkap: "Memuat...",
    email: "",
    target_bulanan: 0,
    total_pencapaian: 0,
  });

  useEffect(() => {
    fetchDataProfil();
  }, []);

  const fetchDataProfil = async () => {
    try {
      setLoading(true);
      // PENGAMBILAN TOKEN MENGGUNAKAN ASYNCSTORAGE
      const token = await AsyncStorage.getItem("mobile_token");

      if (!token) {
        Alert.alert("Sesi Tidak Valid", "Silakan login ulang.");
        router.replace("/");
        return;
      }

      // 3. UBAH KE IP ADDRESS LAPTOP ANDA (Sama seperti di halaman login)
      const baseUrl = "http://10.12.9.236:8000"; 
      const config = { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } };

      // Ambil profil dasar
      const meResponse = await axios.get(`${baseUrl}/api/user`, config);
      const myUser = meResponse.data;

      // Ambil total riwayat penjualan untuk realisasi
      const riwayatResponse = await axios.get(`${baseUrl}/api/transaksi/riwayat`, config);
      const riwayatData = Array.isArray(riwayatResponse.data) ? riwayatResponse.data : riwayatResponse.data.data || [];
      
      const totalRealisasi = riwayatData.reduce((total: number, trx: any) => {
        return total + (trx.total_harga || 0);
      }, 0);

      setUserData({
        id: myUser.id,
        nama_lengkap: myUser.name || myUser.nama_lengkap,
        email: myUser.email,
        target_bulanan: myUser.target_bulanan || 0,
        total_pencapaian: totalRealisasi,
      });
    } catch (error: unknown) {
      console.error(error);
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        Alert.alert("Sesi Habis", "Sesi Anda telah kedaluwarsa. Silakan login kembali.");
        handleLogout();
      } else {
        Alert.alert("Koneksi Gagal", "Gagal mengambil data dari server. Pastikan IP Address benar.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    // PENGHAPUSAN TOKEN MENGGUNAKAN ASYNCSTORAGE
    await AsyncStorage.removeItem("mobile_token");
    router.replace("/");
  };

  const target = userData.target_bulanan;
  const realisasi = userData.total_pencapaian;
  let persentase = 0;

  if (target > 0) {
    persentase = Math.round((realisasi / target) * 100);
    if (persentase > 100) persentase = 100;
  }

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color="#10b981" />
        <Text style={{ marginTop: 10, color: "#6b7280" }}>Memuat data profil...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.headerCard}>
        <View style={styles.avatarCircle}>
          <FontAwesome name="user" size={60} color="#fff" />
        </View>
        <Text style={styles.userName}>{userData.nama_lengkap}</Text>
        <Text style={styles.userRole}>{userData.email}</Text>

        <View style={styles.infoRow}>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>ID Pegawai</Text>
            <Text style={styles.infoValue}>SLS-00{userData.id}</Text>
          </View>
          {/* Kolom Area telah dihapus dari sini */}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Laporan Target Bulanan</Text>

        <View style={styles.batteryWrapper}>
          <View style={styles.batteryBody}>
            <View
              style={[
                styles.batteryFill,
                {
                  width: `${persentase}%`,
                  backgroundColor: persentase >= 100 ? "#3b82f6" : "#10b981",
                },
              ]}
            />
            <Text style={styles.batteryText}>{persentase}%</Text>
          </View>
          <View style={styles.batteryCap} />
        </View>

        <View style={styles.statsRow}>
          <View>
            <Text style={styles.statLabel}>Target</Text>
            <Text style={styles.statValue}>
              Rp {target.toLocaleString("id-ID")}
            </Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.statLabel}>Realisasi</Text>
            <Text style={styles.statValue}>
              Rp {realisasi.toLocaleString("id-ID")}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.menuList}>
        <TouchableOpacity style={styles.menuItem} onPress={fetchDataProfil}>
          <FontAwesome name="refresh" size={20} color="#6b7280" />
          <Text style={styles.menuText}>Segarkan Data</Text>
          <FontAwesome name="angle-right" size={20} color="#d1d5db" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
          <FontAwesome name="sign-out" size={20} color="#ef4444" />
          <Text style={[styles.menuText, { color: "#ef4444" }]}>
            Keluar Aplikasi
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f3f4f6" },
  headerCard: {
    backgroundColor: "#10b981",
    padding: 30,
    alignItems: "center",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    elevation: 4,
  },
  avatarCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  userName: { color: "#fff", fontSize: 22, fontWeight: "bold" },
  userRole: { color: "#ecfdf5", fontSize: 14, marginBottom: 20 },
  infoRow: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-around",
  },
  infoBox: { alignItems: "center" },
  infoLabel: { color: "#ecfdf5", fontSize: 12, opacity: 0.8 },
  infoValue: { color: "#fff", fontWeight: "bold" },

  section: {
    backgroundColor: "#fff",
    margin: 20,
    padding: 20,
    borderRadius: 15,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#374151",
  },

  batteryWrapper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  batteryBody: {
    width: "85%",
    height: 60,
    borderWidth: 3,
    borderColor: "#d1d5db",
    borderRadius: 10,
    padding: 4,
    position: "relative",
    overflow: "hidden",
  },
  batteryFill: { height: "100%", borderRadius: 4 },
  batteryCap: {
    width: 10,
    height: 25,
    backgroundColor: "#d1d5db",
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
  },
  batteryText: {
    position: "absolute",
    width: "100%",
    textAlign: "center",
    top: 15,
    fontWeight: "bold",
    fontSize: 18,
    color: "#1f2937",
  },

  statsRow: { flexDirection: "row", justifyContent: "space-between" },
  statLabel: { fontSize: 12, color: "#6b7280" },
  statValue: { fontSize: 14, fontWeight: "bold", color: "#10b981" },

  menuList: { marginHorizontal: 20, marginBottom: 30 },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 1,
  },
  menuText: {
    flex: 1,
    marginLeft: 15,
    fontSize: 15,
    color: "#374151",
    fontWeight: "500",
  },
});