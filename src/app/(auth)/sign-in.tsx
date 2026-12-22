import { useSignIn } from "@clerk/expo";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  CodeFormValue,
  codeSchema,
  SignInFormValue,
  signInSchema,
} from "../../../lib/schemas/auth";
export default function SignIn() {
  const { signIn, errors, fetchStatus } = useSignIn();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const {
    control,
    handleSubmit,
    formState: { errors: formErrors },
  } = useForm<SignInFormValue>({
    resolver: zodResolver(signInSchema),
    mode: "onBlur",
    defaultValues: {
      email: "",
      password: "",
    },
  });
  const {
    control: codeControl,
    handleSubmit: handleCodeSubmit,
    formState: { errors: codeFormErrors },
  } = useForm<CodeFormValue>({
    resolver: zodResolver(codeSchema),
    mode: "onBlur",
    defaultValues: {
      code: "",
    },
  });
  const onSignInPress = async (values: SignInFormValue) => {
    setEmail(values.email);
    const { error } = await signIn.password({
      emailAddress: values.email,
      password: values.password,
    });
    if (error) return;
    if (signIn.status === "complete") {
      await signIn.finalize({
        navigate: ({ session, decorateUrl }) => {
          if (session?.currentTask) {
            return;
          }
          const url = decorateUrl("/(root)/(tabs)/");
          router.replace(url as any);
        },
      });
    } else if (signIn.status === "needs_second_factor") {
      await signIn.mfa.sendPhoneCode();
    } else if (signIn.status === "needs_client_trust") {
      const emailCodeFactor = signIn.supportedSecondFactors.find(
        (factor) => factor.strategy === "email_code",
      );
      if (emailCodeFactor) {
        await signIn.mfa.sendEmailCode();
      }
    } else {
      console.error("SignIn Attempt Failed", signIn);
    }
  };
  const onVerifyPress = async ({ code }: { code: string }) => {
    await signIn.mfa.verifyEmailCode({ code });
    if (signIn.status === "complete") {
      await signIn.finalize({
        navigate: ({ session, decorateUrl }) => {
          if (session?.currentTask) return;
          const url = decorateUrl("/(root)/(tabs)/");
          router.replace(url as any);
        },
      });
    } else {
      console.error("Verification failed or sign-In not complete.", signIn);
    }
  };
  const isLoading = fetchStatus === "fetching";
  if (signIn.status === "needs_client_trust") {
    return (
      <KeyboardAvoidingView
        behavior={"padding"}
        className="flex-1 bg-brand-body"
      >
        <View className="flex-1 items-center justify-center px-6 -mt-16">
          <Image
            source={require("../../../assets/images/favicon.png")}
            className="w-44 h-44"
            resizeMode="contain"
          />
          <Text className="text-3xl font-bold text-[#1A1D26] mb-2 leading-tight">
            Verify Your Account
          </Text>
          <Controller
            control={codeControl}
            name="code"
            render={({ field: { value, onChange } }) => {
              return (
                <TextInput
                  placeholder="Enter verification Code"
                  className="w-full border border-[#E8E6DF] bg-white rounded-xl px-4 py-3 text-[#1A1D26]"
                  value={value}
                  onChangeText={onChange}
                  placeholderTextColor="#8A8D96"
                  autoCapitalize="none"
                />
              );
            }}
          />
          {codeFormErrors?.code && (
            <Text className="text-red-500 text-sm mb-2">
              {codeFormErrors?.code?.message}
            </Text>
          )}
          {errors?.fields?.code && (
            <Text className="text-red-500 text-sm mb-2">
              {errors?.fields?.code?.message}
            </Text>
          )}
          <TouchableOpacity
            className="w-full bg-brand-blue py-4 rounded-xl items-center my-4"
            disabled={isLoading}
            onPress={handleCodeSubmit(onVerifyPress)}
          >
            <Text className="text-white font-semibold text-base">Verify</Text>
          </TouchableOpacity>
          <Text>Didn't receive a code?</Text>
          <TouchableOpacity
            className="mt-1"
            onPress={() => signIn.mfa.sendEmailCode()}
          >
            <Text className="text-brand-blue font-semibold">Resend Code</Text>
          </TouchableOpacity>
          <TouchableOpacity className="mt-1" onPress={() => signIn.reset()}>
            <Text className="text-brand-coral font-semibold">
              Sign In Reset
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }
  return (
    <KeyboardAvoidingView behavior={"padding"} className="flex-1 bg-brand-body">
      <View className="flex-1 justify-center px-6 -mt-16">
        <View className="items-center">
          <Image
            source={require("../../../assets/images/favicon.png")}
            className="w-44 h-44"
            resizeMode="contain"
          />
          <Text className="text-3xl font-bold text-[#1A1D26] mb-2 leading-tight">
            Welcome Back!
          </Text>
          <Text className="text-brand-text-muted text-base mb-8">
            Sign in to continue to your account
          </Text>
        </View>
        <View className="gap-2">
          <Controller
            control={control}
            name="email"
            render={({ field: { value, onChange } }) => {
              return (
                <TextInput
                  placeholder="Email Address"
                  className="border border-[#E8E6DF] bg-white rounded-xl px-4 py-3 text-[#1A1D26]"
                  value={value}
                  onChangeText={onChange}
                  placeholderTextColor="#8A8D96"
                  autoCapitalize="none"
                />
              );
            }}
          />
          {formErrors?.email && (
            <Text className="text-red-500 text-sm mb-2">
              {formErrors?.email?.message}
            </Text>
          )}
          {errors?.fields?.identifier && (
            <Text className="text-red-500 text-sm mb-2">
              {errors?.fields?.identifier?.message}
            </Text>
          )}
          <Controller
            control={control}
            name="password"
            render={({ field: { value, onChange } }) => {
              return (
                <TextInput
                  placeholder="Password"
                  className="border border-[#E8E6DF] bg-white rounded-xl px-4 py-3 text-[#1A1D26]"
                  value={value}
                  onChangeText={onChange}
                  placeholderTextColor="#8A8D96"
                  autoCapitalize="none"
                  secureTextEntry
                />
              );
            }}
          />
          {formErrors?.password && (
            <Text className="text-red-500 text-sm mb-2">
              {formErrors?.password?.message}
            </Text>
          )}
          {errors?.fields?.password && (
            <Text className="text-red-500 text-sm mb-2">
              {errors?.fields?.password?.message}
            </Text>
          )}
          <TouchableOpacity
            className="w-full bg-brand-blue py-4 rounded-xl items-center my-4"
            disabled={isLoading}
            onPress={handleSubmit(onSignInPress)}
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-semibold text-base">
                Sign In
              </Text>
            )}
          </TouchableOpacity>
          <View className="flex-row justify-center">
            <Text className="text-brand-text-muted">
              Want to create an account?{" "}
            </Text>
            <Link href="/sign-up">
              <Text className="text-brand-blue font-semibold">Sign Up</Text>
            </Link>
          </View>
          {/* Required by Clerk for bot protection */}
          <View nativeID="clerk-captcha" />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
