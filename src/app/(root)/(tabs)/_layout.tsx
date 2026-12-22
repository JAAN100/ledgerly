import { Feather } from "@expo/vector-icons";
import { NativeTabs } from "expo-router/native-tabs";
import { Tabs } from "expo-router/tabs";
import { Platform } from "react-native";

const useNativeTabs = Platform.OS === "ios";

export default function TabLayout() {
  if (useNativeTabs) {
    return (
      <NativeTabs
        backgroundColor="#0B0E14"
        tintColor="#4A9EFF"
        iconColor={{ default: "#5C5F68", selected: "#4A9EFF" }}
        labelStyle={{
          default: { color: "#5C5F68" },
          selected: { color: "#4A9EFF" },
        }}
      >
        {/* Home */}
        <NativeTabs.Trigger name="index">
          <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="house.fill" md="home" />
        </NativeTabs.Trigger>

        {/* Transaction */}
        <NativeTabs.Trigger name="transaction">
          <NativeTabs.Trigger.Label>Transaction</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="list.bullet" md="receipt" />
        </NativeTabs.Trigger>

        {/* Add Transaction */}
        <NativeTabs.Trigger name="add-transaction">
          <NativeTabs.Trigger.Label>Add</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="plus.circle.fill" md="add_circle" />
        </NativeTabs.Trigger>

        {/* Assistance */}
        <NativeTabs.Trigger name="assistance">
          <NativeTabs.Trigger.Label>Assistance</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="headset" md="support_agent" />
        </NativeTabs.Trigger>

        {/* Profile */}
        <NativeTabs.Trigger name="profile">
          <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="person.fill" md="person" />
        </NativeTabs.Trigger>
      </NativeTabs>
    );
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#4A9EFF",
        tabBarInactiveTintColor: "#5C5F68",
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopColor: "#E8E6DF",
          paddingTop: 5,
          height: 64,
        },
      }}
    >
      {/* Home */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => (
            <Feather name="home" size={23} color={color} />
          ),
        }}
      />

      {/* Transaction */}
      <Tabs.Screen
        name="transaction"
        options={{
          title: "Transaction",
          tabBarIcon: ({ color }) => (
            <Feather name="list" size={23} color={color} />
          ),
        }}
      />

      {/* Add Transaction */}
      <Tabs.Screen
        name="add-transaction"
        options={{
          title: "Add",
          tabBarIcon: ({ color }) => (
            <Feather name="plus-circle" size={23} color={color} />
          ),
        }}
      />

      {/* Assistance */}
      <Tabs.Screen
        name="assistance"
        options={{
          title: "Assistance",
          tabBarIcon: ({ color }) => (
            <Feather name="cpu" size={23} color={color} />
          ),
        }}
      />
      {/* Profile */}
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color }) => (
            <Feather name="user" size={23} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
