import { StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Tabs } from "expo-router";

import { useTheme } from "@mobile/lib/theme";

export default function TabsLayout() {
  const t = useTheme();
  const { bottom } = useSafeAreaInsets();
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
          height: 60 + Math.max(8, bottom),
          paddingTop: 8,
          paddingBottom: Math.max(8, bottom),
          shadowColor: "#09122D",
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: t.dark ? 0.35 : 0.06,
          shadowRadius: 14,
          elevation: 10,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "700",
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Trang chủ",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "home" : "home-outline"}
              size={22}
              color={typeof color === "string" ? color : t.muted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="learn"
        options={{
          title: "Lộ trình",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "map" : "map-outline"}
              size={22}
              color={typeof color === "string" ? color : t.muted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="sona"
        options={{
          title: "Sona",
          tabBarIcon: ({ focused }) => (
            <View
              style={[
                styles.centerPill,
                {
                  backgroundColor: focused ? "#1040B4" : "#1859E8",
                  borderColor: t.card,
                },
              ]}
            >
              <Ionicons name="mic" size={22} color="#FFFFFF" />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="library"
        options={{
          title: "Kho học",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "book" : "book-outline"}
              size={22}
              color={typeof color === "string" ? color : t.muted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: "Cá nhân",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "person" : "person-outline"}
              size={22}
              color={typeof color === "string" ? color : t.muted}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  centerPill: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginTop: -18,
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#1D63F4",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.34,
    shadowRadius: 12,
    elevation: 6,
  },
});
