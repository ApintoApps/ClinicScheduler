# AintoGH ANC Scheduler

A professional Antenatal Care (ANC) scheduling system built with Next.js 15, PostgreSQL, Drizzle ORM, and Genkit AI.

## GitHub Remote Setup (HTTPS Method)

If you get a "Permission denied (publickey)" error, it means you haven't set up SSH keys. Follow these steps to use HTTPS instead:

1. **Reset Remote to HTTPS:**
   Run the following command in your terminal:
   ```bash
   npm run git:setup
   ```
   *This removes the old SSH 'origin' and adds the HTTPS one.*

2. **Generate a Personal Access Token (PAT):**
   - Go to [GitHub Settings > Developer Settings > Personal access tokens > Tokens (classic)](https://github.com/settings/tokens).
   - Click **Generate new token (classic)**.
   - Give it a name (e.g., "ClinicScheduler") and select the **repo** scope.
   - Copy the token immediately! (You won't see it again).

3. **Push your code:**
   ```bash
   git add .
   git commit -m "Initial commit to new repository"
   git push -u origin main
   ```
   - When prompted for a **username**, enter your GitHub username.
   - When prompted for a **password**, **PASTE THE TOKEN** you just generated (standard passwords no longer work for Git pushes).

## Local Development

1. **Install dependencies:**
   ```bash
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
