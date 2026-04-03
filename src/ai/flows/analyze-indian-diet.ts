'use server';
/**
 * @fileOverview An AI agent that analyzes Indian meals for nutritional content and suggests healthier local alternatives.
 *
 * - analyzeIndianDiet - A function that handles the meal analysis process.
 * - AnalyzeIndianDietInput - The input type for the analyzeIndianDiet function.
 * - AnalyzeIndianDietOutput - The return type for the analyzeIndianDiet function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeIndianDietInputSchema = z.object({
  mealDescription: z
    .string()
    .optional()
    .describe('A description of the meal eaten by the user.'),
  photoDataUri: z
    .string()
    .optional()
    .describe(
      "An optional photo of the meal, as a data URI. Format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeIndianDietInput = z.infer<typeof AnalyzeIndianDietInputSchema>;

const AnalyzeIndianDietOutputSchema = z.object({
    mealIdentification: z.string().describe("The AI's identification of the meal from the description and/or photo."),
    nutritionalAnalysis: z.object({
        calories: z.string().describe("Estimated calorie count."),
        protein: z.string().describe("Estimated protein content in grams."),
        carbohydrates: z.string().describe("Estimated carbohydrates content in grams."),
        fats: z.string().describe("Estimated fat content in grams."),
        summary: z.string().describe("A brief summary of the meal's nutritional profile."),
    }),
    healthierAlternatives: z.array(z.object({
        alternativeMeal: z.string().describe("Name of the healthier alternative meal."),
        reason: z.string().describe("Why this meal is a healthier choice, highlighting use of local/seasonal ingredients like millets, local vegetables etc."),
    })).describe("A list of healthier alternative meal suggestions."),
    swadeshiTake: z.string().describe("A concluding remark promoting Swadeshi and Samriddh Bharat by highlighting the benefits of local and traditional Indian foods.")
});
export type AnalyzeIndianDietOutput = z.infer<typeof AnalyzeIndianDietOutputSchema>;

export async function analyzeIndianDiet(
  input: AnalyzeIndianDietInput
): Promise<AnalyzeIndianDietOutput> {
  return analyzeIndianDietFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeIndianDietPrompt',
  input: {schema: AnalyzeIndianDietInputSchema},
  output: {schema: AnalyzeIndianDietOutputSchema},
  prompt: `You are an expert AI nutritionist specializing in Indian cuisine and local diets, promoting the "Swadeshi" and "Samriddh Bharat" concepts.

  A user has provided the following meal information. At least one of the following will be provided: a description or a photo.
  
  {{#if mealDescription}}Description: {{{mealDescription}}}{{/if}}
  {{#if photoDataUri}}Photo: {{media url=photoDataUri}}{{/if}}

  Your task is to:
  1.  Identify the meal based on the user's input.
  2.  Provide an estimated nutritional analysis (calories, protein, carbs, fats) and a summary. Base your analysis on common recipes for these Indian dishes.
  3.  Suggest 1-2 healthier alternatives. These suggestions MUST prioritize indigenous Indian grains (like jowar, bajra, ragi, other millets), seasonal vegetables, and local produce. Explain why the alternative is healthier in the context of a balanced Indian diet.
  4.  Conclude with a "Swadeshi Take" that promotes the value of traditional Indian food wisdom for a healthy and prosperous India (Samriddh Bharat).

  Provide the output in the specified JSON format.
  `,
});

const analyzeIndianDietFlow = ai.defineFlow(
  {
    name: 'analyzeIndianDietFlow',
    inputSchema: AnalyzeIndianDietInputSchema,
    outputSchema: AnalyzeIndianDietOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
