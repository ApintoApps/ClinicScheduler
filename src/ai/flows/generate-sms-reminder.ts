'use server';

/**
 * @fileOverview An SMS appointment reminder AI agent.
 *
 * - generateSMSReminder - A function that generates personalized SMS appointment reminders.
 * - GenerateSMSReminderInput - The input type for the generateSMSReminder function.
 * - GenerateSMSReminderOutput - The return type for the generateSMSReminder function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSMSReminderInputSchema = z.object({
  clientName: z.string().describe('The name of the client.'),
  appointmentDetails: z.string().describe('Details of the appointment, including date and time.'),
});
export type GenerateSMSReminderInput = z.infer<typeof GenerateSMSReminderInputSchema>;

const GenerateSMSReminderOutputSchema = z.object({
  smsReminder: z.string().describe('The personalized SMS reminder message.'),
});
export type GenerateSMSReminderOutput = z.infer<typeof GenerateSMSReminderOutputSchema>;

export async function generateSMSReminder(input: GenerateSMSReminderInput): Promise<GenerateSMSReminderOutput> {
  return generateSMSReminderFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSMSReminderPrompt',
  input: {schema: GenerateSMSReminderInputSchema},
  output: {schema: GenerateSMSReminderOutputSchema},
  prompt: `You are an expert SMS message generator for appointment reminders.

  Based on the client's name and appointment details, generate a personalized SMS reminder message. The reminder should be brief and to the point.

  Client Name: {{{clientName}}}
  Appointment Details: {{{appointmentDetails}}}

  SMS Reminder:`,
});

const generateSMSReminderFlow = ai.defineFlow(
  {
    name: 'generateSMSReminderFlow',
    inputSchema: GenerateSMSReminderInputSchema,
    outputSchema: GenerateSMSReminderOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
