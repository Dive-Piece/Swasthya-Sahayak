import { config } from 'dotenv';
config();

import '@/ai/flows/analyze-symptoms-for-possible-causes.ts';
import '@/ai/flows/digitize-prescription-and-create-reminders.ts';
import '@/ai/flows/recommend-treatment-suggestions.ts';
import '@/ai/flows/advise-on-doctor-referral-necessity.ts';
import '@/ai/flows/search-medication-prices.ts';
import '@/ai/flows/simple-chat.ts';
import '@/ai/flows/analyze-visual-health.ts';
import '@/ai/flows/analyze-indian-diet.ts';
import '@/ai/flows/mental-wellness-chat.ts';
