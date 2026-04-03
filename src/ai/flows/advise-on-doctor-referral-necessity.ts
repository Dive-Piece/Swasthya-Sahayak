'use server';

/**
 * @fileOverview Determines whether a doctor referral is necessary based on symptoms,
 * potential causes, risk factors, and common conditions specific to India.
 *
 * - adviseOnDoctorReferralNecessity - A function that advises on the necessity of a doctor referral.
 * - AdviseOnDoctorReferralNecessityInput - The input type for the adviseOnDoctorReferralNecessity function.
 * - AdviseOnDoctorReferralNecessityOutput - The return type for the adviseOnDoctorReferralNecessity function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AdviseOnDoctorReferralNecessityInputSchema = z.object({
  symptoms: z
    .string()
    .describe('A description of the experienced symptoms, including severity and duration.'),
  potentialCauses: z
    .string()
    .describe('Possible causes or conditions suggested by the symptom analysis.'),
  riskFactors: z
    .string()
    .describe(
      'Any known risk factors, such as pre-existing conditions, family history, or lifestyle factors.'
    ),
});
export type AdviseOnDoctorReferralNecessityInput = z.infer<
  typeof AdviseOnDoctorReferralNecessityInputSchema
>;

const AdviseOnDoctorReferralNecessityOutputSchema = z.object({
  isDoctorReferralNecessary: z
    .boolean()
    .describe(
      'Whether or not seeing a doctor is necessary based on the provided information.'
    ),
  urgency: z
    .string()
    .describe(
      'The level of urgency for seeking medical attention (e.g., immediately, within 24 hours, within a week).'
    ),
  rationale: z
    .string()
    .describe(
      'The reasoning behind the recommendation, considering the symptoms, potential causes, risk factors, and common conditions in India.'
    ),
});
export type AdviseOnDoctorReferralNecessityOutput = z.infer<
  typeof AdviseOnDoctorReferralNecessityOutputSchema
>;

export async function adviseOnDoctorReferralNecessity(
  input: AdviseOnDoctorReferralNecessityInput
): Promise<AdviseOnDoctorReferralNecessityOutput> {
  return adviseOnDoctorReferralNecessityFlow(input);
}

const prompt = ai.definePrompt({
  name: 'adviseOnDoctorReferralNecessityPrompt',
  input: {schema: AdviseOnDoctorReferralNecessityInputSchema},
  output: {schema: AdviseOnDoctorReferralNecessityOutputSchema},
  prompt: `You are an AI-powered medical assistant specialized in advising patients in India whether to seek a doctor referral based on their symptoms, potential causes, and risk factors.

  Given the following information, determine if a doctor referral is necessary and provide a rationale for your recommendation. Consider common conditions and healthcare access realities specific to India.

  Symptoms: {{{symptoms}}}
  Potential Causes: {{{potentialCauses}}}
  Risk Factors: {{{riskFactors}}}

  Provide your assessment in the following JSON format:
  {
    "isDoctorReferralNecessary": true or false,
    "urgency": "immediately", "within 24 hours", "within a week", or "not necessary at this time",
    "rationale": "Explain the reasoning behind the referral recommendation, considering all provided factors and the Indian healthcare context."
  }`,
});

const adviseOnDoctorReferralNecessityFlow = ai.defineFlow(
  {
    name: 'adviseOnDoctorReferralNecessityFlow',
    inputSchema: AdviseOnDoctorReferralNecessityInputSchema,
    outputSchema: AdviseOnDoctorReferralNecessityOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
