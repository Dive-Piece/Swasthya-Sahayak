'use server';

/**
 * @fileOverview Searches for medication prices and affordable alternatives.
 *
 * - searchMedicationPrices - A function that searches for medication prices.
 * - SearchMedicationPricesInput - The input type for the searchMedicationPrices function.
 * - SearchMedicationPricesOutput - The return type for the searchMedicationPrices function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SearchMedicationPricesInputSchema = z.object({
  medicationName: z.string().describe('The name of the medication to search for.'),
  location: z.string().optional().describe('The user\'s location to narrow down the search.'),
});
export type SearchMedicationPricesInput = z.infer<typeof SearchMedicationPricesInputSchema>;

const SearchMedicationPricesOutputSchema = z.object({
  medications: z.array(z.object({
    name: z.string().describe('The name of the medication.'),
    price: z.number().describe('The price of the medication in INR.'),
    pharmacy: z.string().describe('The pharmacy where the medication is available.'),
    availability: z.enum(['In Stock', 'Out of Stock']).describe('The availability status of the medication.'),
  })).describe('A list of medications matching the search query.'),
  alternatives: z.array(z.object({
    name: z.string().describe('The name of the medication.'),
    price: z.number().describe('The price of the medication in INR.'),
    pharmacy: z.string().describe('The pharmacy where the medication is available.'),
    availability: z.enum(['In Stock', 'Out of Stock']).describe('The availability status of the medication.'),
  })).describe('A list of affordable alternatives for the searched medication.'),
});
export type SearchMedicationPricesOutput = z.infer<typeof SearchMedicationPricesOutputSchema>;

export async function searchMedicationPrices(
  input: SearchMedicationPricesInput
): Promise<SearchMedicationPricesOutput> {
  return searchMedicationPricesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'searchMedicationPricesPrompt',
  input: {schema: SearchMedicationPricesInputSchema},
  output: {schema: SearchMedicationPricesOutputSchema},
  prompt: `You are an AI assistant that helps users in India find prices for medications and suggests affordable alternatives.

  Search for the medication "{{medicationName}}"
  {{#if location}} in {{location}}{{/if}}.

  Provide a list of prices from different online and local pharmacies (like Apollo, MedPlus, NetMeds, Pharmeasy, 1mg).
  Also, suggest 1-2 affordable generic alternatives if available. For each medication and alternative, provide the name, price, pharmacy, and availability.
  
  Assume current market prices. If you don't have exact live data, provide realistic estimates.
  `,
});

const searchMedicationPricesFlow = ai.defineFlow(
  {
    name: 'searchMedicationPricesFlow',
    inputSchema: SearchMedicationPricesInputSchema,
    outputSchema: SearchMedicationPricesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
