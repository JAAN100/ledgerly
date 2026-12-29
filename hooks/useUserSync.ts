import { useUser } from "@clerk/expo";
import { useEffect } from "react";
import { useUserStore } from "../store/userStore";
import { useSupabase } from "./useSupabase";

export const useUserSync = () => {
  const { user } = useUser();
  const setCurrency = useUserStore((state) => state.setCurrency);
  const setNeedsOnboarding = useUserStore((state) => state.setNeedsOnboarding);
  const authSupabase = useSupabase();

  useEffect(() => {
    if (!user) return;
    const syncUser = async () => {
      try {
        const { data, error } = await authSupabase
          .from("users")
          .select("clerk_id, currency")
          .eq("clerk_id", user.id)
          .single();
        if (error && error.code !== "PGRST116") {
          console.error("Error fetching user data:", error);
          setNeedsOnboarding(true);
          return;
        }
        if (data) {
          setCurrency(data?.currency ?? "INR");
          setNeedsOnboarding(!data?.currency);
          return;
        }
        const email = user.emailAddresses[0]?.emailAddress;

        const { data: newUser, error: insertError } = await authSupabase
          .from("users")
          .upsert(
            {
              clerk_id: user.id,
              email,
              name: `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim(),
              image_url: user.imageUrl,
            },
            { onConflict: "clerk_id", ignoreDuplicates: false },
          )
          .select("currency")
          .single();

        if (insertError) {
          console.error("Error inserting user data:", insertError);
          setNeedsOnboarding(true);
          return;
        }

        setCurrency(newUser?.currency ?? "INR");
        setNeedsOnboarding(!newUser?.currency);

        const { error: accountError } = await authSupabase
          .from("accounts")
          .upsert(
            {
              user_id: user.id,
              name: "CASH",
              type: "CASH",
              balance: 0,
              is_default: true,
            },
            { onConflict: "user_id, name", ignoreDuplicates: true },
          );

        if (accountError) {
          console.error("Error inserting default account:", accountError);
          return;
        }
      } catch (error) {
        console.error("Unexpected error during user sync:", error);
        setNeedsOnboarding(true);
      }
    };
    void syncUser();
  }, [user, authSupabase, setCurrency, setNeedsOnboarding]);
};
