# AintoGH ANC Scheduler

A professional Antenatal Care (ANC) scheduling system built with Next.js 15, PostgreSQL, Drizzle ORM, and Genkit AI.

## GitHub Remote Setup

To "log out" of the old remote and connect to the new repository at `git@github.com:ApintoApps/ClinicScheduler.git`, follow these steps:

1. **Initialize Git (if not already done):**
   ```bash
   git init
   ```

2. **Switch to the new remote:**
   Run the helper script added to `package.json`:
   ```bash
   npm run git:setup
   ```
   *This command removes the old 'origin' and adds the new one.*

3. **Push your code:**
   ```bash
   git add .
   git commit -m "Initial commit to new repository"
   git push -u origin main
   ```

## Local Development

1. **Install dependencies:**
   ```bashgit branch -M main

   npm install
   ```

2. **Setup Database:**
   - Add your `DATABASE_URL` to the `.env` file.
   - Push the schema: `npm run db:push`
   - Seed initial data: `npm run db:seed`

3. **Run the app:**
   ```bash
   npm run dev
   ```

## Tech Stack
- **Framework:** Next.js 15 (App Router)
- **Database:** PostgreSQL with Drizzle ORM
- **AI:** Genkit (Google Gemini 2.0 Flash)
- **UI:** ShadCN UI & Tailwind CSS
