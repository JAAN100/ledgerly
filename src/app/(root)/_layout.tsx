import { useAuth } from "@clerk/expo";
import { Redirect, Slot, usePathname } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { useUserSync } from "../../../hooks/useUserSync";
import { useUserStore } from "../../../store/userStore";
export default function RootGroupLayout() {
  const { isSignedIn } = useAuth();
  const needOnboarding = useUserStore((state) => state.needsOnboarding);
  const pathname = usePathname();
  const [minLoadDone, setMinLoadDone] = useState(false);

  useUserSync();

  useEffect(() => {
    const timer = setTimeout(() => {
      setMinLoadDone(true);
    }, 1500); // 1 second delay
    return () => clearTimeout(timer);
  }, []);

  if (!isSignedIn) {
    return <Redirect href="/sign-in" />;
  }

  if (!minLoadDone && needOnboarding === null) {
    return (
      <View className="flex-1 bg-brand-body items-center justify-center">
        <ActivityIndicator size="large" color="#1A1D26" />
      </View>
    );
  }

  if (needOnboarding && pathname !== "/onboarding") {
    return <Redirect href="/(root)/onboarding" />;
  }
  return <Slot />;
}
