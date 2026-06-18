import { Tabs } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ 
      tabBarActiveTintColor: '#10b981', 
      headerShown: false, 
      tabBarStyle: { height: 60, paddingBottom: 10, paddingTop: 5 }
    }}>
      
      {/* 1. MENU UTAMA YANG DITAMPILKAN */}
      <Tabs.Screen
        name="index" 
        options={{
          title: 'Beranda',
          tabBarIcon: ({ color }) => <FontAwesome name="home" size={24} color={color} />,
        }}
      />
      
      <Tabs.Screen
        name="penjualan" 
        options={{
          title: 'Transaksi',
          tabBarIcon: ({ color }) => <FontAwesome name="shopping-cart" size={24} color={color} />,
        }}
      />

      {/* --- MENU BARU: RIWAYAT & NOTA --- */}
      <Tabs.Screen
        name="riwayat"
        options={{
          title: 'Riwayat',
          tabBarIcon: ({ color }) => <FontAwesome name="history" size={24} color={color} />,
        }}
      />

      <Tabs.Screen
        name="rekomendasi"
        options={{
          title: 'Rekomendasi Produk',
          tabBarIcon: ({ color }) => <FontAwesome name="magic" size={24} color={color} />,
        }}
      />
      
      <Tabs.Screen
        name="profil"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color }) => <FontAwesome name="user" size={24} color={color} />,
        }}
      />

      <Tabs.Screen
        name="tambah-toko"
        options={{
          href: null, 
        }}
      />
      <Tabs.Screen
        name="login"
        options={{
          href: null, 
          tabBarStyle: { display: 'none' } 
        }}
      />
      <Tabs.Screen
        name="modal"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="Explore" 
        options={{ href: null }}
      />
      <Tabs.Screen name="prop" options={{ href: null }} />
      <Tabs.Screen name="Sales" options={{ href: null }} />
      
    </Tabs>
  );
}