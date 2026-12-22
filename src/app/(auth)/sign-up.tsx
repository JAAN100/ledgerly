import { useAuth, useSignUp } from "@clerk/expo";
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
  SignUpFormValue,
  signUpSchema,
} from "../../../lib/schemas/auth";
export default function SignUp() {
  const { signUp, errors, fetchStatus } = useSignUp();
  const { isSignedIn } = useAuth();
  const router = useRouter();
  const isLoading = fetchStatus === "fetching";
  const [email, setEmail] = useState("");
  const {
    control,
    handleSubmit,
    formState: { errors: formErrors },
  } = useForm<SignUpFormValue>({
    resolver: zodResolver(signUpSchema),
    mode: "onBlur",
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
    },
  });

  const {
    control: codeControl,
    handleSubmit: handleCodeSubmit,
    formState: { errors: codeErrors },
  } = useForm<CodeFormValue>({
    resolver: zodResolver(codeSchema),
    mode: "onBlur",
    defaultValues: {
      code: "",
    },
  });
  const onSignUpPress = async (values: SignUpFormValue) => {
    setEmail(values.email);

    const { error } = await signUp.password({
      emailAddress: values.email,
      password: values.password,
      firstName: values.firstName,
      lastName: values.lastName,
    });
    if (error) {
      console.error(JSON.stringify(error, null, 2));
      return;
    }
    if (!error) {
      await signUp.verifications.sendEmailCode();
    }
  };
  const onVerifyPress = async ({ code }: { code: string }) => {
    await signUp.verifications.verifyEmailCode({ code });
    if (signUp.status === "complete") {
      await signUp.finalize({
        navigate: ({ session, decorateUrl }) => {
          if (session?.currentTask) return;
          const url = decorateUrl("/(root)/(tabs)/");
          router.replace(url as any);
        },
      });
    } else {
      console.error("Verification failed or sign-up not complete.", signUp);
    }
  };
  if (signUp.status === "complete" || isSignedIn) {
    return null;
  }
  if (
    signUp.status === "missing_requirements" &&
    signUp.unverifiedFields.includes("email_address") &&
    signUp.missingFields.length === 0
  ) {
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
          <Text className="text-brand-text-muted text-base mb-8 text-center">
            We sent a code to{" "}
            {email.length > 8 ? `${email.slice(0, 10)}...` : email}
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
          {codeErrors?.code && (
            <Text className="text-red-500 text-sm mb-2">
              {codeErrors?.code?.message}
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
            onPress={() => signUp.verifications.sendEmailCode()}
          >
            <Text className="text-brand-blue font-semibold">Resend Code</Text>
          </TouchableOpacity>
          <TouchableOpacity className="mt-1" onPress={() => signUp.reset()}>
            <Text className="text-brand-coral font-semibold">
              Sign Up Reset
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
            Create Account
          </Text>
          <Text className="text-brand-text-muted text-base mb-8">
            Money tracker, powered by AI
          </Text>
        </View>
        <View className="gap-2">
          <View className="flex-row gap-3">
            <Controller
              control={control}
              name="firstName"
              render={({ field: { value, onChange } }) => {
                return (
                  <TextInput
                    placeholder="First Name"
                    className="flex-1 border border-[#E8E6DF] bg-white rounded-xl px-4 py-3 text-[#1A1D26]"
                    value={value}
                    onChangeText={onChange}
                    placeholderTextColor="#8A8D96"
                    autoCapitalize="words"
                  />
                );
              }}
            />
            <Controller
              control={control}
              name="lastName"
              render={({ field: { value, onChange } }) => {
                return (
                  <TextInput
                    placeholder="Last Name"
                    className="flex-1 border border-[#E8E6DF] bg-white rounded-xl px-4 py-3 text-[#1A1D26]"
                    value={value}
                    onChangeText={onChange}
                    placeholderTextColor="#8A8D96"
                    autoCapitalize="words"
                  />
                );
              }}
            />
          </View>
          {(formErrors?.firstName || formErrors?.lastName) && (
            <Text className="text-red-500 text-sm mb-2">
              {formErrors?.firstName?.message || formErrors?.lastName?.message}
            </Text>
          )}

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
          {errors?.fields?.emailAddress && (
            <Text className="text-red-500 text-sm mb-2">
              {errors?.fields?.emailAddress?.message}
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
            onPress={handleSubmit(onSignUpPress)}
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-semibold text-base">
                Sign Up
              </Text>
            )}
          </TouchableOpacity>
          <View className="flex-row justify-center">
            <Text className="text-brand-text-muted">
              Already have an account?{" "}
            </Text>
            <Link href="/sign-in">
              <Text className="text-brand-blue font-semibold">Sign In</Text>
            </Link>
          </View>
          {/* Required by Clerk for bot protection */}
          <View nativeID="clerk-captcha" />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
