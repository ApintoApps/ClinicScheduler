
import {
  pgTable,
  varchar,
  integer,
  timestamp,
  date,
  text,
  pgEnum,
  uniqueIndex,
  boolean,
  serial,
} from "drizzle-orm/pg-core";

// Define enums
export const userRoleEnum = pgEnum("user_role", ["Admin", "Staff"]);

// Define tables
export const userStatuses = pgTable("anc_scheduler_user_statuses", {
  id: varchar("id", { length: 255 }).primaryKey(),
  name: varchar("name", { length: 50 }).notNull().unique(),
});

export const users = pgTable("anc_scheduler_users", {
  id: varchar("id", { length: 255 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  role: userRoleEnum("role").notNull().default("Staff"),
  userStatusId: varchar("user_status_id", { length: 255 })
    .notNull()
    .references(() => userStatuses.id),
  joined: date("joined").notNull(),
});

export const clientStatuses = pgTable("anc_scheduler_client_statuses", {
  id: varchar("id", { length: 255 }).primaryKey(),
  name: varchar("name", { length: 50 }).notNull().unique(),
});

export const clients = pgTable(
  "anc_scheduler_clients",
  {
    id: varchar("id", { length: 255 }).primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    phone: varchar("phone", { length: 50 }).notNull(),
    address: text("address"),
    gestationalAge: integer("gestational_age").notNull(),
    lastUpdatedGestAgeAt: timestamp("last_updated_gest_age_at", {
      withTimezone: true,
    })
      .notNull()
      .defaultNow(),
    clientStatusId: varchar("client_status_id", { length: 255 })
      .notNull()
      .references(() => clientStatuses.id),
    avatar: varchar("avatar", { length: 255 }),
  },
  (table) => {
    return {
      phoneIdx: uniqueIndex("phone_idx").on(table.phone),
    };
  }
);

export const appointmentStatuses = pgTable(
  "anc_scheduler_appointment_statuses",
  {
    id: varchar("id", { length: 255 }).primaryKey(),
    name: varchar("name", { length: 50 }).notNull().unique(),
  }
);

export const appointmentTypes = pgTable("anc_scheduler_appointment_types", {
  id: varchar("id", { length: 255 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  duration: varchar("duration", { length: 50 }).notNull(),
});

export const appointments = pgTable("anc_scheduler_appointments", {
  id: varchar("id", { length: 255 }).primaryKey(),
  clientId: varchar("client_id", { length: 255 })
    .notNull()
    .references(() => clients.id, { onDelete: 'cascade' }),
  appointmentStatusId: varchar("appointment_status_id", { length: 255 })
    .notNull()
    .references(() => appointmentStatuses.id),
  date: timestamp("date", { withTimezone: true }).notNull(),
  time: varchar("time", { length: 50 }).notNull(),
  appointmentTypeId: varchar("appointment_type_id", { length: 255 })
    .notNull()
    .references(() => appointmentTypes.id),
});

export const importLogs = pgTable("anc_scheduler_import_logs", {
  id: varchar("id", { length: 255 }).primaryKey(),
  date: timestamp("date", { withTimezone: true }).notNull().defaultNow(),
  fileName: varchar("file_name", { length: 255 }).notNull(),
  successfulImports: integer("successful_imports").notNull(),
  incompleteRecords: integer("incomplete_records").notNull(),
});

export const settings = pgTable("anc_scheduler_settings", {
    id: serial("id").primaryKey(),
    dailySchedulingLimit: integer("daily_scheduling_limit").notNull().default(40),
    hourlySchedulingLimit: integer("hourly_scheduling_limit").notNull().default(8),
});

export const availableTimeSlots = pgTable("anc_scheduler_available_time_slots", {
    id: serial("id").primaryKey(),
    slot: varchar("slot", { length: 50 }).notNull().unique(),
    isEnabled: boolean("is_enabled").notNull().default(true),
});
