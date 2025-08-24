'use server';

/**
 * @fileOverview Implements an AI-powered eligibility checker for potential blood donors.
 *
 * - eligibilityChecker - A function that takes a health questionnaire as input and returns an assessment of the donor's fitness to donate.
 * - EligibilityCheckerInput - The input type for the eligibilityChecker function, representing the health questionnaire.
 * - EligibilityCheckerOutput - The return type for the eligibilityChecker function, providing the AI's assessment and reasoning.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EligibilityCheckerInputSchema = z.object({
  age: z.number().describe('The age of the potential donor.'),
  weight: z.number().describe('The weight of the potential donor in kilograms.'),
  lastDonationDate: z.string().describe('The date of the last blood donation, if any, in YYYY-MM-DD format. If never donated, enter null'),
  healthConditions: z
    .string()
    .describe(
      'Any pre-existing health conditions the potential donor may have. If none, explicitly state \'None\'.' 
    ),
  medications: z
    .string()
    .describe(
      'Any medications the potential donor is currently taking. If none, explicitly state \'None\'.' 
    ),
  recentInfections: z
    .string()
    .describe(
      'Any recent infections or illnesses the potential donor has experienced. If none, explicitly state \'None\'.' 
    ),
});
export type EligibilityCheckerInput = z.infer<typeof EligibilityCheckerInputSchema>;

const EligibilityCheckerOutputSchema = z.object({
  isEligible: z.boolean().describe('Whether the potential donor is eligible to donate blood.'),
  reasoning: z.string().describe('The AI’s reasoning behind the eligibility assessment.'),
});
export type EligibilityCheckerOutput = z.infer<typeof EligibilityCheckerOutputSchema>;

export async function eligibilityChecker(
  input: EligibilityCheckerInput
): Promise<EligibilityCheckerOutput> {
  return eligibilityCheckerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'eligibilityCheckerPrompt',
  input: {schema: EligibilityCheckerInputSchema},
  output: {schema: EligibilityCheckerOutputSchema},
  prompt: `You are an AI assistant specialized in determining blood donation eligibility based on a health questionnaire. Please analyze the provided information and provide a clear eligibility assessment.

  Consider the following criteria:
  - Minimum age: 18 years
  - Minimum weight: 50 kg
  - Minimum gap between donations: 3 months
  - Absence of significant health conditions or medications that may disqualify the donor
  - No recent infections or illnesses

  Input:
  Age: {{{age}}}
  Weight: {{{weight}}} kg
  Last Donation Date: {{{lastDonationDate}}}
  Health Conditions: {{{healthConditions}}}
  Medications: {{{medications}}}
  Recent Infections: {{{recentInfections}}}

  Based on the above information, determine if the potential donor is eligible to donate blood and provide a concise explanation for your assessment.
  `,
});

const eligibilityCheckerFlow = ai.defineFlow(
  {
    name: 'eligibilityCheckerFlow',
    inputSchema: EligibilityCheckerInputSchema,
    outputSchema: EligibilityCheckerOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
