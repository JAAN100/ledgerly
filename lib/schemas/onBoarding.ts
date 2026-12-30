import { z } from "zod";

export const onBoardingSchema = z.object({
  startingBalance: z
    .string()
    .min(1, "Please enter a starting balance")
    .refine((v) => {
      const parsed = parseFloat(v.replace(/,/g, ""));
      return !Number.isNaN(parsed) && parsed >= 0;
    }, "Please enter a valid starting balance"),
});

export type OnBoardingFromValue = z.infer<typeof onBoardingSchema>;
