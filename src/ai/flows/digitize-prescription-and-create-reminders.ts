'use server';
/**
 * @fileOverview An AI agent that digitizes a handwritten prescription from a photo and creates medication reminders.
 *
 * - digitizePrescriptionAndCreateReminders - A function that handles the prescription digitization and reminder creation process.
 * - DigitizePrescriptionAndCreateRemindersInput - The input type for the digitizePrescriptionAndCreateReminders function.
 * - DigitizePrescriptionAndCreateRemindersOutput - The return type for the digitizePrescriptionAndCreateReminders function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DigitizePrescriptionAndCreateRemindersInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a doctor's handwritten prescription, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DigitizePrescriptionAndCreateRemindersInput = z.infer<typeof DigitizePrescriptionAndCreateRemindersInputSchema>;

const DigitizePrescriptionAndCreateRemindersOutputSchema = z.object({
  digitizedPrescription: z.string().describe('The digitized text from the handwritten prescription.'),
  medicationReminders: z
    .array(z.string())
    .describe('A list of medication reminders to be created.'),
  instructions: z.string().describe('Clear instructions for taking the medication.'),
});
export type DigitizePrescriptionAndCreateRemindersOutput = z.infer<typeof DigitizePrescriptionAndCreateRemindersOutputSchema>;

export async function digitizePrescriptionAndCreateReminders(
  input: DigitizePrescriptionAndCreateRemindersInput
): Promise<DigitizePrescriptionAndCreateRemindersOutput> {
  return digitizePrescriptionAndCreateRemindersFlow(input);
}

const prompt = ai.definePrompt({
  name: 'digitizePrescriptionAndCreateRemindersPrompt',
  input: {schema: DigitizePrescriptionAndCreateRemindersInputSchema},
  output: {schema: DigitizePrescriptionAndCreateRemindersOutputSchema},
  prompt: `You are an AI assistant that helps users digitize their doctor\'s handwritten prescriptions and create medication reminders.

  Given a photo of a handwritten prescription, you will:
  1. Extract the text from the prescription.
  2. Create a list of medication reminders to be created based on the prescription.
  3. Provide clear instructions for taking the medication.

  Photo: {{media url=photoDataUri}}
  `,
});

const digitizePrescriptionAndCreateRemindersFlow = ai.defineFlow(
  {
    name: 'digitizePrescriptionAndCreateRemindersFlow',
    inputSchema: DigitizePrescriptionAndCreateRemindersInputSchema,
    outputSchema: DigitizePrescriptionAndCreateRemindersOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
