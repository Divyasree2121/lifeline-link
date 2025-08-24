import { z } from "zod";

export const eligibilityCheckSchema = z.object({
  age: z.coerce.number().min(18, "You must be at least 18 years old.").max(100),
  weight: z.coerce.number().min(50, "You must weigh at least 50 kg."),
  lastDonationDate: z.date().optional(),
  healthConditions: z.string().min(1, "Please state your health conditions or 'None'.").max(500),
  medications: z.string().min(1, "Please list your medications or 'None'.").max(500),
  recentInfections: z.string().min(1, "Please list recent infections or 'None'.").max(500),
});

export type EligibilityCheckFormValues = z.infer<typeof eligibilityCheckSchema>;
