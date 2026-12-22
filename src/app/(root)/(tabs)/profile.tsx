import { useAuth, useUser } from "@clerk/expo";
import { useRouter } from "expo-router";
import { Alert, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
export default function profile() {
  const { user } = useUser();
  const { signOut } = useAuth();
  const router = useRouter();
  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          try {
            await signOut();
            router.replace("/sign-in");
          } catch (error) {
            console.error("Sign out error:", error);
            Alert.alert("Error", "Failed to sign out. Please try again.");
          }
        },
      },
    ]);
  };
  return (
    <SafeAreaView className="flex-1 bg-brand-body">
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-2xl font-bold text-[#1A1D26] mb-4">
          {user?.firstName} {user?.lastName}
        </Text>
        <Text className="text-brand-text-muted text-base mb-8 text-center">
          {user?.emailAddresses[0].emailAddress}
        </Text>
        <TouchableOpacity
          onPress={handleSignOut}
          className="bg-brand-primary py-3 px-6 rounded-xl"
        >
          <Text className="text-red-800 font-medium">Sign Out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
