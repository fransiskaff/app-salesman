import AsyncStorage from "@react-native-async-storage/async-storage";
import axios, { isAxiosError } from "axios";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Gagal", "Email dan Password tidak boleh kosong!");
      return;
    }

    try {
      const serverIP = "10.12.9.236";

      const response = await axios.post(`http://${serverIP}:8000/api/login`, {
        email: email,
        password: password,
      });

      const token = response.data.access_token;

      await AsyncStorage.setItem("mobile_token", token);

      Alert.alert("Sukses", "Anda berhasil masuk!");

      router.replace("/profil");
    } catch (error: unknown) {
      console.error("Error Login:", error);

      const errorMessage = isAxiosError(error)
        ? (error.response?.data?.message ??
          "Cek kembali Email dan Password Anda.")
        : "Cek kembali Email dan Password Anda.";
      Alert.alert("Login Gagal", errorMessage);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>SALESPRO</Text>

      <Text style={styles.label}>Email Pegawai</Text>
      <TextInput
        style={styles.input}
        placeholder="Masukkan Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <Text style={styles.label}>Password</Text>
      <TextInput
        style={styles.input}
        placeholder="Masukkan Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>MASUK</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    flex: 1,
    justifyContent: "center",
    backgroundColor: "#f8f9fa",
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: 40,
    color: "#10b981",
    letterSpacing: 1.5,
  },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#343a40",
    marginBottom: 5,
    marginLeft: 2,
  },
  input: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dee2e6",
    padding: 15,
    marginBottom: 20,
    borderRadius: 10,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#10b981",
    padding: 15,
    alignItems: "center",
    borderRadius: 10,
    marginTop: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
    letterSpacing: 1,
  },
});
