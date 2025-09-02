// lib/db/seed.ts
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';
import * as dotenv from 'dotenv';
import { 
    appointmentStatusData,
    clientStatusData, 
    userStatusData,
    initialClientsData,
    usersData,
    appointmentsData,
    allTimeSlots
} from '../data';
import { settings as settingsTable, appointmentTypes as appointmentTypesTable, availableTimeSlots as availableTimeSlotsTable } from './schema';
import { useSettingsManager } from '@/hooks/use-settings-manager';


dotenv.config({
  path: '.env',
});

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing from .env file");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle(pool, { schema });

async function seed() {
  console.log("Seeding database...");

  // Seed Statuses
  console.log("Seeding statuses...");
  await db.insert(schema.appointmentStatuses).values(appointmentStatusData).onConflictDoNothing();
  await db.insert(schema.clientStatuses).values(clientStatusData).onConflictDoNothing();
  await db.insert(schema.userStatuses).values(userStatusData).onConflictDoNothing();

  // Seed Users
  console.log("Seeding users...");
  await db.insert(schema.users).values(usersData).onConflictDoNothing();

  // Seed Clients
  console.log("Seeding clients...");
  await db.insert(schema.clients).values(initialClientsData).onConflictDoNothing();

  // Seed Appointment Types (from settings hook)
  const { settings } = useSettingsManager.getState();
  console.log("Seeding appointment types...");
  await db.insert(appointmentTypesTable).values(settings.appointmentTypes).onConflictDoNothing();

  // Seed Appointments
  console.log("Seeding appointments...");
  const formattedAppointments = appointmentsData.map(a => ({
      ...a,
      date: new Date(a.date), // Convert ISO string to Date object
  }))
  await db.insert(schema.appointments).values(formattedAppointments).onConflictDoNothing();

  // Seed Settings
  console.log("Seeding settings...");
  await db.insert(settingsTable).values({
      dailySchedulingLimit: settings.schedulingLimits.daily,
      hourlySchedulingLimit: settings.schedulingLimits.hourly
  }).onConflictDoNothing();

  // Seed Available Time Slots
  console.log("Seeding available time slots...");
  const timeSlotsToSeed = allTimeSlots.map(slot => ({
      slot,
      isEnabled: settings.availableTimeSlots[slot] || false
  }));
  await db.insert(availableTimeSlotsTable).values(timeSlotsToSeed).onConflictDoNothing();

  console.log("Seeding complete.");
  await pool.end();
}

seed().catch((err) => {
  console.error("Error during seeding:", err);
  process.exit(1);
});
