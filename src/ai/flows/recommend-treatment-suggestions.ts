'use server';

/**
 * @fileOverview Provides treatment suggestions based on symptom analysis.
 *
 * - recommendTreatmentSuggestions - A function that suggests treatments and remedies.
 * - TreatmentSuggestionsInput - The input type for the recommendTreatmentSuggestions function.
 * - TreatmentSuggestionsOutput - The return type for the recommendTreatmentSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TreatmentSuggestionsInputSchema = z.object({
  symptoms: z
    .string()
    .describe('A detailed description of the experienced symptoms.'),
  ailment: z.string().optional().describe('The identified ailment, if known.'),
  userContext: z
    .string()
    .optional()
    .describe('Additional context about the user, such as age, sex, and medical history.'),
});
export type TreatmentSuggestionsInput = z.infer<typeof TreatmentSuggestionsInputSchema>;

const TreatmentSuggestionsOutputSchema = z.object({
  suggestions: z.array(
    z.object({
      treatment: z.string().describe('The name of the suggested treatment or remedy.'),
      dosage: z.string().describe('Dosage recommendations for the treatment.'),
      medicalConsultationNeeded: z
        .boolean()
        .describe(
          'Whether or not medical consultation is needed. True if the symptoms are severe.'
        ),
      reason: z.string().describe('Reasoning for the suggestion.'),
    })
  ).describe('A list of treatment suggestions.'),
});
export type TreatmentSuggestionsOutput = z.infer<typeof TreatmentSuggestionsOutputSchema>;

export async function recommendTreatmentSuggestions(
  input: TreatmentSuggestionsInput
): Promise<TreatmentSuggestionsOutput> {
  return recommendTreatmentSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'treatmentSuggestionsPrompt',
  input: {schema: TreatmentSuggestionsInputSchema},
  output: {schema: TreatmentSuggestionsOutputSchema},
  prompt: `You are an AI assistant designed to provide treatment and remedy suggestions for common ailments based on user-reported symptoms. Your recommendations must be limited to home remedies and natural treatments ONLY. Do NOT suggest any over-the-counter or prescription medications.

  Analyze the following symptoms and, if provided, the identified ailment and user context, to recommend potential home remedies.
  Include guidance on preparation and usage, and advise when medical consultation is necessary.

  Symptoms: {{{symptoms}}}
  Ailment (if known): {{{ailment}}}
  User Context: {{{userContext}}}

  Provide a list of treatment suggestions. For each suggestion, include the treatment name, usage instructions (in the 'dosage' field), a boolean value indicating whether medical consultation is needed, and a brief reason for the suggestion.
  IMPORTANT: For every suggestion, append the following disclaimer to the 'reason' field: "This is a home remedy and not a substitute for professional medical advice. Consult a doctor if symptoms persist."
  `,
});

const recommendTreatmentSuggestionsFlow = ai.defineFlow(
  {
    name: 'recommendTreatmentSuggestionsFlow',
    inputSchema: TreatmentSuggestionsInputSchema,
    outputSchema: TreatmentSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
