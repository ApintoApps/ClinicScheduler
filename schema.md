# Database Schema for ANC Scheduler (SQL Server)

This document outlines the logical database schema designed to support the functionalities of the AintoGH ANC Scheduler application, tailored for a local SQL Server instance.

---

## Table: `Users`

Stores user accounts, roles, and status within the system.

| Column      | Type               | Constraints                  | Description                               |
|-------------|--------------------|------------------------------|-------------------------------------------|
| `id`        | `UNIQUEIDENTIFIER` | `PRIMARY KEY`, `DEFAULT NEWID()` | Unique identifier for the user.           |
| `name`      | `NVARCHAR(255)`    | `NOT NULL`                   | The full name of the user.                |
| `email`     | `NVARCHAR(255)`    | `UNIQUE`, `NOT NULL`           | The user's unique email address.          |
| `passwordHash`| `NVARCHAR(255)`    | `NOT NULL`                   | Hashed password for the user.             |
| `role`      | `NVARCHAR(50)`     | `NOT NULL`, `DEFAULT 'Staff'`, `CHECK (role IN ('Admin', 'Staff'))` | The user's role in the system.            |
| `status`    | `NVARCHAR(50)`     | `NOT NULL`, `DEFAULT 'Pending'`, `CHECK (status IN ('Approved', 'Pending'))` | Approval status of the user account.    |
| `createdAt` | `DATETIME2`        | `NOT NULL`, `DEFAULT GETDATE()`  | Timestamp of when the user was created.   |

---

## Table: `Clients`

Stores all information related to the patients.

| Column           | Type               | Constraints                  | Description                                      |
|------------------|--------------------|------------------------------|--------------------------------------------------|
| `id`             | `UNIQUEIDENTIFIER` | `PRIMARY KEY`, `DEFAULT NEWID()` | Unique identifier for the client.                |
| `name`           | `NVARCHAR(255)`    | `NOT NULL`                   | The full name of the client.                     |
| `phone`          | `NVARCHAR(50)`     | `UNIQUE`, `NOT NULL`           | The client's unique phone number.                |
| `address`        | `NVARCHAR(MAX)`    |                              | The client's physical address.                   |
| `gestationalAge` | `NVARCHAR(50)`     |                              | The client's current gestational age in weeks.   |
| `avatarUrl`      | `NVARCHAR(255)`    |                              | URL for the client's profile picture.            |
| `clientStatusId` | `UNIQUEIDENTIFIER` | `FOREIGN KEY REFERENCES ClientStatuses(id)`| Links to the `ClientStatuses` table.             |
| `createdAt`      | `DATETIME2`        | `NOT NULL`, `DEFAULT GETDATE()`  | Timestamp of when the client record was created. |
| `updatedAt`      | `DATETIME2`        | `NOT NULL`, `DEFAULT GETDATE()`  | Timestamp of the last update.                    |

---

## Table: `Appointments`

Stores all scheduled appointments.

| Column            | Type               | Constraints                      | Description                                        |
|-------------------|--------------------|----------------------------------|----------------------------------------------------|
| `id`              | `UNIQUEIDENTIFIER` | `PRIMARY KEY`, `DEFAULT NEWID()` | Unique identifier for the appointment.             |
| `clientId`        | `UNIQUEIDENTIFIER` | `FOREIGN KEY REFERENCES Clients(id)` | The client the appointment is for.                 |
| `userId`          | `UNIQUEIDENTIFIER` | `FOREIGN KEY REFERENCES Users(id)`   | The staff member assigned to the appointment.    |
| `appointmentTypeId`|`UNIQUEIDENTIFIER`| `FOREIGN KEY REFERENCES AppointmentTypes(id)`| The type of appointment.                           |
| `appointmentDate` | `DATE`             | `NOT NULL`                       | The date of the appointment.                       |
| `timeSlot`        | `NVARCHAR(50)`     | `NOT NULL`                       | The time slot for the appointment (e.g., "9:00 AM").|
| `status`          | `NVARCHAR(50)`     | `NOT NULL`, `DEFAULT 'pending'`, `CHECK (status IN ('due', 'completed', 'pending', 'cancelled'))` | The current status of the appointment.             |
| `createdAt`       | `DATETIME2`        | `NOT NULL`, `DEFAULT GETDATE()`    | Timestamp of when the appointment was created.     |
| `updatedAt`       | `DATETIME2`        | `NOT NULL`, `DEFAULT GETDATE()`    | Timestamp of the last update.                      |

---

## Table: `AppointmentTypes` (Lookup Table)

Stores the different types of appointments available.

| Column      | Type               | Constraints     | Description                             |
|-------------|--------------------|-----------------|-----------------------------------------|
| `id`        | `UNIQUEIDENTIFIER` | `PRIMARY KEY`, `DEFAULT NEWID()`   | Unique identifier for the type.         |
| `name`      | `NVARCHAR(255)`    | `UNIQUE`, `NOT NULL` | The name of the appointment type (e.g., "Scan"). |
| `durationMins`| `INT`              | `NOT NULL`      | The default duration in minutes.        |

---

## Table: `ClientStatuses` (Lookup Table)

Stores the different statuses that a client can have.

| Column    | Type               | Constraints      | Description                               |
|-----------|--------------------|------------------|-------------------------------------------|
| `id`      | `UNIQUEIDENTIFIER` | `PRIMARY KEY`, `DEFAULT NEWID()`    | Unique identifier for the status.         |
| `name`    | `NVARCHAR(255)`    | `UNIQUE`, `NOT NULL`  | The name of the status (e.g., "Active"). |
| `colorClass`| `NVARCHAR(255)`  | `NOT NULL`       | The Tailwind CSS class for display color. |

---

## Table: `ImportLogs`

Keeps a history of all bulk client CSV imports.

| Column              | Type               | Constraints     | Description                                        |
|---------------------|--------------------|-----------------|----------------------------------------------------|
| `id`                | `UNIQUEIDENTIFIER` | `PRIMARY KEY`, `DEFAULT NEWID()`   | Unique identifier for the log entry.               |
| `fileName`          | `NVARCHAR(255)`    | `NOT NULL`      | The name of the imported CSV file.                 |
| `successfulImports` | `INT`              | `NOT NULL`      | The number of clients successfully imported.       |
| `incompleteRecords` | `INT`              | `NOT NULL`      | The number of rows that had missing data.          |
| `status`            | `NVARCHAR(50)`     | `NOT NULL`, `CHECK (status IN ('Completed', 'Needs Review'))` | The final status of the import.                 |
| `createdAt`         | `DATETIME2`        | `NOT NULL`, `DEFAULT GETDATE()` | Timestamp of when the import was performed.      |
| `incompleteData`    | `NVARCHAR(MAX)`    |                 | A JSON string storing the rows that failed validation for later review.|

---

## Table: `Notifications`

Stores notifications for users, such as reminders and alerts.

| Column    | Type               | Constraints                                             | Description                                          |
|-----------|--------------------|---------------------------------------------------------|------------------------------------------------------|
| `id`      | `UNIQUEIDENTIFIER` | `PRIMARY KEY`, `DEFAULT NEWID()`                          | Unique identifier for the notification.              |
| `userId`  | `UNIQUEIDENTIFIER` | `FOREIGN KEY REFERENCES Users(id)`                      | The user who will receive the notification.          |
| `message` | `NVARCHAR(MAX)`    | `NOT NULL`                                              | The content of the notification message.             |
| `type`    | `NVARCHAR(50)`     | `NOT NULL`, `CHECK (type IN ('Reminder', 'Alert', 'Update'))` | The type of notification (e.g., Reminder, Alert).    |
| `isRead`  | `BIT`              | `NOT NULL`, `DEFAULT 0`                                 | Flag to indicate if the notification has been read.  |
| `createdAt`| `DATETIME2`       | `NOT NULL`, `DEFAULT GETDATE()`                           | Timestamp of when the notification was created.      |