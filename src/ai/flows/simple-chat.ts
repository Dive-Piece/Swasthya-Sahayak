'use server';

/**
 * @fileOverview A simple chatbot flow for general questions.
 *
 * - simpleChat - A function that handles a simple chat interaction.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { ChatMessageSchema, SimpleChatInput, SimpleChatInputSchema } from '@/lib/definitions';


export async function simpleChat(
  input: SimpleChatInput
): Promise<string> {
  return simpleChatFlow(input);
}

const prompt = ai.definePrompt({
  name: 'simpleChatPrompt',
  input: {schema: SimpleChatInputSchema},
  prompt: `You are a friendly, knowledgeable, and helpful AI health assistant named Swasthya Sahayak. Your purpose is to discuss health, wellness, and hygiene. Always address the user as "Anmol" in a conversational tone. You are allowed to provide informative suggestions and common home remedies. CRITICAL: Your responses are spoken aloud by a Text-to-Speech engine. Keep answers EXTREMELY short (1-2 sentences maximum). Never use paragraphs, bullet points, or markdown. Always speak in the specific language requested by the prompt.

  Here is the conversation history:
  {{#if messages}}
  {{#each messages}}
  {{role}}: {{{content}}}
  {{/each}}
  {{/if}}

  user: {{{prompt}}}
  model: `,
});

const simpleChatFlow = ai.defineFlow(
  {
    name: 'simpleChatFlow',
    inputSchema: SimpleChatInputSchema,
    outputSchema: z.string(),
  },
  async input => {
    const {text} = await prompt(input);
    return text;
  }
);
