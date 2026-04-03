import { z } from 'zod';

export type Medication = {
  name: string;
  price: number;
  pharmacy: string;
  availability: 'In Stock' | 'Out of Stock';
};

export type MedicationAlternative = Medication & {
  original: string;
};

export type HealthTip = {
  id: number;
  tip: string;
  category: string;
};

export type Reminder = {
  id: number;
  title: string;
  time: string;
  type: 'Medication' | 'Appointment';
};

export type HealthCamp = {
  id: number;
  name: string;
  organizer: string;
  address: string;
  date: string;
  time: string;
  services: string[];
};

export type EmergencyContact = {
  id: number;
  name: string;
  phone: string;
  type: 'Hospital' | 'Ambulance' | 'Police' | 'Poison Control';
};


export const ChatMessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

export const SimpleChatInputSchema = z.object({
  messages: z.array(ChatMessageSchema).optional().describe("The history of the conversation."),
  prompt: z.string().describe('The user\'s current message.'),
});
export type SimpleChatInput = z.infer<typeof SimpleChatInputSchema>;

export type WomensHealthResource = {
  id: number;
  name: string;
  type: 'Jan Aushadhi Kendra' | 'Safe Toilet' | 'ASHA/Anganwadi';
  address: string;
  contact?: string;
  notes?: string;
};
