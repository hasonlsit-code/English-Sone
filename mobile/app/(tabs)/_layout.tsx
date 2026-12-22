import { StyleSheet, View } from "react-native";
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
          height: 84,
          paddingTop: 8,
          paddingBottom: 22,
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
          title: "Nói AI",
          tabBarIcon: ({ focused }) => (
            <View
              style={[
                styles.centerPill,
                {
                  backgroundColor: focused ? t.primary : t.navyHero,
                  borderColor: focused ? t.spark : "rgba(29, 99, 244, 0.35)",
                },
              ]}
            >
              <Ionicons name="mic" size={22} color={focused ? "#FFFFFF" : t.spark} />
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
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#1D63F4",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.34,
    shadowRadius: 12,
    elevation: 6,
  },
});
