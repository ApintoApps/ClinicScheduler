# Architecture Overview: AintoGH ANC Scheduler

This document outlines the core architecture and technology stack of the AintoGH ANC Scheduler to provide context for feature-specific implementations.

## Technology Stack
- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS with ShadCN UI components
- **Database:** PostgreSQL
- **ORM:** Drizzle ORM
- **AI Engine:** Genkit with Google AI (Gemini 2.0 Flash)
- **Icons:** Lucide React
- **Charts:** Recharts
- **Date Handling:** date-fns and date-fns-tz (critical for hydration-safe UTC handling)

## Data Layer Pattern
- **Schema Definition:** Centralized in `src/lib/db/schema.ts` using Drizzle's `pgTable`.
- **Server Actions:** Located in `src/lib/actions.ts`. These provide the bridge between the client and the database.
- **Custom Hooks:** Feature-specific logic is encapsulated in hooks (e.g., `useClientManager.ts`). These hooks handle state, toast notifications, and call the Server Actions.
- **Client Components:** Most UI components are `'use client'` to leverage React's interactivity.

## Key Utility: UTC Handling
To prevent Next.js hydration mismatches, all dates are stored as ISO strings and handled using `utcToZonedTime` and `isSameDayInUTC` utilities in `src/lib/utils.ts`.

## AI Integration
Genkit flows are defined in `src/ai/flows/`. They use Zod for schema validation and Gemini models for text generation (reminders) and polish (support requests).