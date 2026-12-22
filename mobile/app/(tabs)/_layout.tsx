import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

import { useTheme } from "@mobile/lib/theme";

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.primary,
        tabBarInactiveTintColor: t.muted,
        tabBarStyle: {
          backgroundColor: t.card,
          borderTopColor: t.border,
          borderTopWidth: 1,
          height: 82,
          paddingTop: 6,
          paddingBottom: 22,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Tổng quan",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={typeof color === "string" ? color : t.muted} />
          ),
        }}
      />
      <Tabs.Screen
        name="learn"
        options={{
          title: "Lộ trình",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="map-outline" size={size} color={typeof color === "string" ? color : t.muted} />
          ),
        }}
      />
      <Tabs.Screen
        name="sona"
        options={{
          title: "AI Sona",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="sparkles-outline" size={size} color={typeof color === "string" ? color : t.muted} />
          ),
        }}
      />
      <Tabs.Screen
        name="library"
        options={{
          title: "Kho học",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="book-outline" size={size} color={typeof color === "string" ? color : t.muted} />
          ),
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: "Tài khoản",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={typeof color === "string" ? color : t.muted} />
          ),
        }}
      />
    </Tabs>
  );
}
