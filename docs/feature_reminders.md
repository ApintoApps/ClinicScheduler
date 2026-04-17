# Feature: SMS AI Reminders

## Purpose
Allow staff to generate personalized, AI-crafted SMS reminders for upcoming appointments.

## AI Flow (`generate-sms-reminder.ts`)
- **Input:** `clientName`, `appointmentDetails`.
- **System Prompt:** Instructs the AI to be brief, professional, and personalized.
- **Tool:** Uses Genkit `ai.defineFlow` and `ai.definePrompt`.

## Functionalities
1. **Reminder Generation:**
   - User selects a client and enters appointment details (or they are pre-filled from the Appointments page).
   - "Generate Reminder" button triggers the AI flow.
   - The result is displayed in a card for review.
2. **Actionable Result:**
   - "Send SMS" (currently mocked with a success toast).
   - "Copy Text" to clipboard.
3. **Reminder Log (UI Mock):**
   - Displays a history of sent reminders with status (Sent, Delivered, Failed).

## Architecture
- **AI Backend:** Server-side Genkit flow.
- **Frontend:** `ReminderForm` component using `react-hook-form` to manage inputs and state.
- **Trigger Points:**
   - The main "SMS Reminders" page.
   - The "Send Reminder" action in the Appointments list.