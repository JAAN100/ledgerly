import { useUser } from "@clerk/expo";
import { Feather } from "@expo/vector-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Image,
  KeyboardAvoidingView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ALL_CURRENCIES,
  CurrenyPicker,
} from "../../../components/CurrencyPicker";
import { useSupabase } from "../../../hooks/useSupabase";
import {
  OnBoardingFromValue,
  onBoardingSchema,
} from "../../../lib/schemas/onBoarding";
import { useUserStore } from "../../../store/userStore";
export default function onboardingScreen() {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<OnBoardingFromValue>({
    resolver: zodResolver(onBoardingSchema),
    mode: "onBlur",
    defaultValues: {
      startingBalance: "",
    },
  });
  const [selectedCurrency, setSelectedCurrency] = useState(
    ALL_CURRENCIES.find((c) => c.code === "PKR") ?? ALL_CURRENCIES[0],
  );

  const { user } = useUser();
  const setCurrency = useUserStore((state) => state.setCurrency);
  const setNeedsOnboarding = useUserStore((state) => state.setNeedsOnboarding);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const authSupabase = useSupabase();
  const router = useRouter();
  const handleSave = async ({ startingBalance }: OnBoardingFromValue) => {
    const parse = parseFloat(startingBalance.replace(/,/g, ""));
    setSaving(true);
    setError("");
    const { error: err } = await authSupabase
      .from("users")
      .update({ currency: selectedCurrency.code })
      .eq("clerk_id", user?.id);
    if (err) {
      setError("Failed to save currency. Please try again.");
      setSaving(false);
      return;
    }
    const { data: existing, error: defErr } = await authSupabase
      .from("accounts")
      .select("id, balance")
      .eq("user_id", user!.id)
      .eq("is_default", true)
      .maybeSingle(); // zero rows is not an error

    if (defErr) {
      console.log("fetch account:", defErr.code, defErr.message);
      setError("Failed to fetch default account. Please try again.");
      setSaving(false);
      return;
    }

    let defaultAccount = existing;

    if (!defaultAccount) {
      const { data: created, error: createErr } = await authSupabase
        .from("accounts")
        .insert({
          user_id: user!.id,
          name: "Cash",
          type: "CASH",
          balance: 0,
          is_default: true,
        }) // match your columns
        .select("id, balance")
        .single();

      if (createErr || !created) {
        console.log("create account:", createErr?.code, createErr?.message);
        setError("Failed to create default account. Please try again.");
        setSaving(false);
        return;
      }
      defaultAccount = created;
    }
    const { error: txError } = await authSupabase.from("transactions").insert({
      user_id: user!.id,
      account_id: defaultAccount.id,
      type: "INCOME",
      amount: parse,
      category: "other_income",
      description: "Starting balance",
      date: new Date().toISOString(),
      input_method: "MANUAL",
    });

    if (txError) {
      setSaving(false);
      setError("Something went wrong. Please try again.");
      return;
    }
    const { error: balanceError } = await authSupabase
      .from("accounts")
      .update({ balance: defaultAccount.balance + parse })
      .eq("id", defaultAccount.id);

    setSaving(false);

    if (balanceError) {
      setError("Something went wrong. Please try again.");
      return;
    }

    setCurrency(selectedCurrency.code);
    setNeedsOnboarding(false);
    router.replace("/(root)/(tabs)");
  };
  return (
    <SafeAreaView className="flex-1 bg-brand-body" edges={["top"]}>
      <KeyboardAvoidingView behavior="padding" className="flex-1">
        <View className="flex-1 justify-center px-6 -mt-16">
          <View className="items-center">
            <Image
              source={require("../../../assets/images/favicon.png")}
              className="w-44 h-44"
              resizeMode="contain"
            />
            <Text className="text-3xl font-bold text-[#1A1D26] mb-2 leading-tight">
              Let&apos;s get started!
            </Text>
            <Text className="text-brand-text-muted text-base mb-8">
              A Couple of questions to get your account set up.
            </Text>
          </View>
          <Text className="text-black text-[11px] mb-1.5">
            Starting Balance <Text className="text-red-500">*</Text>
          </Text>
          <View className="flex-row items-center bg-white border border-[#E8E6DF] rounded-xl px-4 mb-1">
            <Text className="text-brand-text-secondary text-sm mr-2">
              {selectedCurrency.symbol}
            </Text>
            <Controller
              control={control}
              name="startingBalance"
              render={({ field: { value, onChange } }) => {
                return (
                  <TextInput
                    className="flex-1 py-3.5 text-sm text-brand-bg"
                    placeholder="e.g. 50000"
                    value={value}
                    onChangeText={(c) => {
                      setError("");
                      onChange(c);
                    }}
                    keyboardType="numeric"
                    returnKeyType="done"
                    placeholderTextColor="#8A8D96"
                    autoCapitalize="none"
                  />
                );
              }}
            />
          </View>
          {errors?.startingBalance && (
            <Text className="text-red-500 text-sm mb-2">
              {errors?.startingBalance?.message}
            </Text>
          )}

          {/* Required by Clerk for bot protection */}
          <Text className="text-black text-[11px] mb-1.5 mt-3">
            Currency <Text className="text-red-500">*</Text>
          </Text>
          <TouchableOpacity
            onPress={() => setPickerOpen(true)}
            className="flex-row justify-between items-center bg-white border border-[#E8E6DF] rounded-xl px-4 py-3 mb-1"
          >
            <Text className="text-brand-bg text-sm mr-2">
              {selectedCurrency.symbol} {selectedCurrency.code} -{" "}
              {selectedCurrency.name}
            </Text>
            <Feather name="chevron-down" size={16} color="#8A8D96" />
          </TouchableOpacity>
          {error ? (
            <Text className="text-red-500 text-sm mb-4">{error}</Text>
          ) : null}
          <TouchableOpacity
            className="w-full bg-brand-blue py-4 rounded-xl items-center my-4"
            disabled={saving}
            onPress={handleSubmit(handleSave)}
          >
            <Text className="text-white text-sm font-semibold">
              {saving ? "Saving..." : "Get Started"}
            </Text>
          </TouchableOpacity>
          <View nativeID="clerk-captcha" />
        </View>
        <CurrenyPicker
          visible={pickerOpen}
          selectedCode={selectedCurrency.code}
          onSelect={(currency) => {
            setSelectedCurrency(currency);
            setPickerOpen(false);
          }}
          onClose={() => setPickerOpen(false)}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
