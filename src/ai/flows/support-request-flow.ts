'use server';

/**
 * @fileOverview An AI flow to polish a user's support request.
 *
 * - polishSupportRequest - A function that takes a brief description and refines it.
 * - PolishSupportRequestInput - The input type for the polishSupportRequest function.
 * - PolishSupportRequestOutput - The return type for the polishSupportRequest function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PolishSupportRequestInputSchema = z.object({
  description: z.string().describe('The user\'s brief description of their problem.'),
});
export type PolishSupportRequestInput = z.infer<typeof PolishSupportRequestInputSchema>;

const PolishSupportRequestOutputSchema = z.object({
  polishedDescription: z.string().describe('The AI-polished, professional support request message.'),
});
export type PolishSupportRequestOutput = z.infer<typeof PolishSupportRequestOutputSchema>;

export async function polishSupportRequest(input: PolishSupportRequestInput): Promise<PolishSupportRequestOutput> {
  return polishSupportRequestFlow(input);
}

const prompt = ai.definePrompt({
  name: 'polishSupportRequestPrompt',
  input: {schema: PolishSupportRequestInputSchema},
  output: {schema: PolishSupportRequestOutputSchema},
  prompt: `You are an expert at writing clear, concise, and professional support requests.

  A user has provided a brief description of their issue. Your task is to rewrite it into a polished and professional message that can be sent to a support team.

  User's Description: {{{description}}}

  Polished Description:`,
});

const polishSupportRequestFlow = ai.defineFlow(
  {
    name: 'polishSupportRequestFlow',
    inputSchema: PolishSupportRequestInputSchema,
    outputSchema: PolishSupportRequestOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
