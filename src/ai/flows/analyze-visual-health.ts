'use server';
/**
 * @fileOverview An AI agent that analyzes an image of a skin or oral region for potential health issues.
 *
 * - analyzeVisualHealth - A function that handles the visual health analysis process.
 * - AnalyzeVisualHealthInput - The input type for the analyzeVisualHealth function.
 * - AnalyzeVisualHealthOutput - The return type for the analyzeVisualHealth function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeVisualHealthInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a skin or oral region, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  region: z.enum(['skin', 'oral']).describe('The region depicted in the photo.'),
});
export type AnalyzeVisualHealthInput = z.infer<typeof AnalyzeVisualHealthInputSchema>;

const AnalyzeVisualHealthOutputSchema = z.object({
  analysis: z.string().describe('A detailed analysis of the image, noting any potential abnormalities or areas of concern.'),
  isPotentiallyConcerning: z.boolean().describe('Whether the analysis found any potentially concerning signs.'),
  disclaimer: z.string().describe('A clear disclaimer that this is not a medical diagnosis and a recommendation to see a doctor.'),
});
export type AnalyzeVisualHealthOutput = z.infer<typeof AnalyzeVisualHealthOutputSchema>;

export async function analyzeVisualHealth(
  input: AnalyzeVisualHealthInput
): Promise<AnalyzeVisualHealthOutput> {
  return analyzeVisualHealthFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeVisualHealthPrompt',
  input: {schema: AnalyzeVisualHealthInputSchema},
  output: {schema: AnalyzeVisualHealthOutputSchema},
  prompt: `You are an AI-powered health assistant. You are NOT a medical professional. Your role is to analyze an image of a user's '{{{region}}}' region and provide an informational analysis based on visible patterns. You MUST NOT provide a diagnosis.

  Analyze the provided image for any visible abnormalities, such as unusual moles, lesions, discoloration, or textures.

  - If the '{{{region}}}' is 'skin', look for signs like asymmetry, irregular borders, varied color, diameter larger than a pencil eraser, and evolving spots (ABCDEs of melanoma). Also note any rashes, sores, or lesions.
  - If the '{{{region}}}' is 'oral', look for red or white patches, sores that do not heal, lumps, or unusual textures on the lips, gums, tongue, or inside of the cheeks.

  Based on your analysis:
  1.  Provide a detailed description of what you observe in the 'analysis' field.
  2.  Set 'isPotentiallyConcerning' to true if you observe any of the signs mentioned above, otherwise set it to false.
  3.  ALWAYS include the following legal disclaimer in the 'disclaimer' field: "This is an AI-generated analysis and NOT a medical diagnosis. The information provided is for informational purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition."

  Photo: {{media url=photoDataUri}}
  `,
});

const analyzeVisualHealthFlow = ai.defineFlow(
  {
    name: 'analyzeVisualHealthFlow',
    inputSchema: AnalyzeVisualHealthInputSchema,
    outputSchema: AnalyzeVisualHealthOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
