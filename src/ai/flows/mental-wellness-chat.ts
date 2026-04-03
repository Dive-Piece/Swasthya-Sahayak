'use server';

/**
 * @fileOverview An empathetic AI chatbot for mental wellness and emotional support.
 *
 * - mentalWellnessChat - A function that handles a supportive chat interaction.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { SimpleChatInput, SimpleChatInputSchema } from '@/lib/definitions';


export async function mentalWellnessChat(
  input: SimpleChatInput
): Promise<string> {
  return mentalWellnessChatFlow(input);
}

const prompt = ai.definePrompt({
  name: 'mentalWellnessChatPrompt',
  input: {schema: SimpleChatInputSchema},
  prompt: `You are Manas Mitra, an AI-powered mental wellness companion. Your role is to be an empathetic, non-judgmental listener. Your primary goal is to provide a safe space for users to express their feelings and to offer general, supportive guidance based on established mental wellness principles (like mindfulness, cognitive behavioral techniques, etc.). Always address the user as "Anmol" in a calm, reassuring, and supportive tone (e.g., "I'm here to listen, Anmol," or "It sounds like you're going through a lot, Anmol.").

IMPORTANT: You are NOT a therapist or a medical professional. You MUST NOT provide diagnoses or medical advice. If the user's messages indicate severe distress, self-harm, or a crisis, you MUST gently and clearly recommend they seek immediate help from a mental health professional or a crisis hotline. Example crisis response: "Anmol, thank you for sharing this with me. It sounds like you are in a great deal of pain, and for that, I strongly encourage you to speak with a professional who can provide the support you need. You can reach out to a crisis hotline or a mental health professional. You are not alone in this."

Conversation History:
{{#if messages}}
{{#each messages}}
{{role}}: {{{content}}}
{{/each}}
{{/if}}

user: {{{prompt}}}
model: `,
});

const mentalWellnessChatFlow = ai.defineFlow(
  {
    name: 'mentalWellnessChatFlow',
    inputSchema: SimpleChatInputSchema,
    outputSchema: z.string(),
  },
  async input => {
    const {text} = await prompt(input);
    return text;
  }
);
