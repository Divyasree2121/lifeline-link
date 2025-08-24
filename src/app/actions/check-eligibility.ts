"use server";

import { eligibilityChecker, EligibilityCheckerInput } from "@/ai/flows/eligibility-checker";
import { eligibilityCheckSchema } from "@/lib/schemas";

export async function checkEligibilityAction(formData: unknown) {
  const validation = eligibilityCheckSchema.safeParse(formData);

  if (!validation.success) {
    return { success: false, error: "Invalid form data." };
  }
  
  const { lastDonationDate, ...rest } = validation.data;

  const aiInput: EligibilityCheckerInput = {
    ...rest,
    lastDonationDate: lastDonationDate ? lastDonationDate.toISOString().split("T")[0] : "null",
  };

  try {
    const result = await eligibilityChecker(aiInput);
    return { success: true, data: result };
  } catch (error) {
    console.error("Error in AI eligibility check:", error);
    return { success: false, error: "An unexpected error occurred. Please try again later." };
  }
}
