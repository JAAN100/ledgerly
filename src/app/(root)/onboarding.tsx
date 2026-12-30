import { Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
export default function onboardingScreen() {
  return (
    <SafeAreaView className="flex-1 bg-brand-body " edges={["top"]}>
      <Text>onboarding</Text>
    </SafeAreaView>
  );
}
