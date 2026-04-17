'use server';

import { db } from './db';
import * as schema from './db/schema';
import { eq, and, between, ilike, or } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

// Clients Actions
export async function getClients() {
  return await db.query.clients.findMany({
    with: {
        status: true,
    }
  });
}

export async function addClient(data: any) {
  const [newClient] = await db.insert(schema.clients).values(data).returning();
  revalidatePath('/dashboard/clients');
  return newClient;
}

export async function updateClient(id: string, data: any) {
  const [updated] = await db.update(schema.clients).set(data).where(eq(schema.clients.id, id)).returning();
  revalidatePath('/dashboard/clients');
  return updated;
}

export async function deleteClient(id: string) {
  await db.delete(schema.clients).where(eq(schema.clients.id, id));
  revalidatePath('/dashboard/clients');
}

// Appointments Actions
export async function getAppointments() {
  return await db.query.appointments.findMany({
    with: {
        client: true,
        status: true,
        type: true,
    }
  });
}

export async function addAppointment(data: any) {
  const [newAppt] = await db.insert(schema.appointments).values(data).returning();
  revalidatePath('/dashboard/appointments');
  revalidatePath('/dashboard');
  return newAppt;
}

export async function updateAppointment(id: string, data: any) {
  const [updated] = await db.update(schema.appointments).set(data).where(eq(schema.appointments.id, id)).returning();
  revalidatePath('/dashboard/appointments');
  revalidatePath('/dashboard');
  return updated;
}

export async function deleteAppointment(id: string) {
  await db.delete(schema.appointments).where(eq(schema.appointments.id, id));
  revalidatePath('/dashboard/appointments');
  revalidatePath('/dashboard');
}

// Users Actions
export async function getUsers() {
  return await db.query.users.findMany({
    with: {
        status: true,
    }
  });
}

export async function addUser(data: any) {
  const [newUser] = await db.insert(schema.users).values(data).returning();
  revalidatePath('/dashboard/settings');
  return newUser;
}

// Statuses and Types
export async function getClientStatuses() {
  return await db.query.clientStatuses.findMany();
}

export async function getAppointmentStatuses() {
    return await db.query.appointmentStatuses.findMany();
}

export async function getAppointmentTypes() {
    return await db.query.appointmentTypes.findMany();
}

export async function getUserStatuses() {
    return await db.query.userStatuses.findMany();
}
