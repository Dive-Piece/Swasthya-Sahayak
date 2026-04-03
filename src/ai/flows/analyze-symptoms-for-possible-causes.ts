'use server';

/**
 * @fileOverview Analyzes user-reported symptoms to suggest possible causes and appropriate next steps.
 *
 * - analyzeSymptoms - A function that handles the symptom analysis process.
 * - AnalyzeSymptomsInput - The input type for the analyzeSymptoms function.
 * - AnalyzeSymptomsOutput - The return type for the analyzeSymptoms function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeSymptomsInputSchema = z.object({
  symptoms: z
    .string()
    .describe('A detailed description of the symptoms experienced by the user.'),
  age: z.number().optional().describe('The age of the user in years.'),
  gender: z.enum(['male', 'female', 'other']).optional().describe('The gender of the user.'),
  location: z.string().optional().describe('The current location of the user.'),
  knownConditions: z
    .string()
    .optional()
    .describe('Any pre-existing medical conditions the user has.'),
});
export type AnalyzeSymptomsInput = z.infer<typeof AnalyzeSymptomsInputSchema>;

const AnalyzeSymptomsOutputSchema = z.object({
  possibleCauses: z
    .array(z.string())
    .describe('A prioritized list of potential causes for the symptoms.'),
  nextSteps: z
    .array(z.string())
    .describe('A clean, point-by-point list of recommended next steps, such as home care and when to see a doctor. This should NOT include any mention of over-the-counter or prescription medications.'),
});
export type AnalyzeSymptomsOutput = z.infer<typeof AnalyzeSymptomsOutputSchema>;

export async function analyzeSymptoms(input: AnalyzeSymptomsInput): Promise<AnalyzeSymptomsOutput> {
  return analyzeSymptomsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeSymptomsPrompt',
  input: {schema: AnalyzeSymptomsInputSchema},
  output: {schema: AnalyzeSymptomsOutputSchema},
  prompt: `You are a medical assistant analyzing symptoms to suggest possible causes and next steps. Your primary goal is to provide safe, general guidance. Always address the user as "Anmol" in a friendly and conversational tone (e.g., "Dekhiye Anmol ji...").

  Consider the following information provided by the user:
  Symptoms: {{{symptoms}}}
  {{#if age}}Age: {{{age}}}{{/if}}
  {{#if gender}}Gender: {{{gender}}}{{/if}}
  {{#if location}}Location: {{{location}}}{{/if}}
  {{#if knownConditions}}Known Conditions: {{{knownConditions}}}{{/if}}

  1. Provide a prioritized list of potential, general causes for the symptoms.
  2. Recommend appropriate next steps as a clear, point-by-point list. 
     - Begin the next steps with a personal address like "Dekhiye Anmol ji, based on what you've told me, here are some steps you can take:".
     - These steps MUST NOT include any over-the-counter or prescription medications.
     - Focus ONLY on general advice (e.g., "get rest", "stay hydrated") and clear instructions on when to see a doctor (e.g., "If symptoms worsen or persist for more than 3 days, consult a healthcare professional.").
     - Incorporate risk factors and common conditions specific to India in your analysis and recommendations.
  
  Format the output as a JSON object with 'possibleCauses' (an array of strings) and 'nextSteps' (an array of strings).
  {
    "possibleCauses": ["Cause 1", "Cause 2", "Cause 3"],
    "nextSteps": ["Step 1: General advice...", "Step 2: When to see a doctor..."]
  }`,
});

const analyzeSymptomsFlow = ai.defineFlow(
  {
    name: 'analyzeSymptomsFlow',
    inputSchema: AnalyzeSymptomsInputSchema,
    outputSchema: AnalyzeSymptomsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
