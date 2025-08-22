
# Database Schema for ANC Scheduler

This document outlines the logical database schema designed to support the functionalities of the AintoGH ANC Scheduler application.

---

## Table: `User`

Stores user accounts, roles, and status within the system.

| Column      | Type               | Constraints                  | Description                               |
|-------------|--------------------|------------------------------|-------------------------------------------|
| `id`        | `UUID`             | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier for the user.           |
| `name`      | `VARCHAR(255)`     | `NOT NULL`                   | The full name of the user.                |
| `email`     | `VARCHAR(255)`     | `UNIQUE`, `NOT NULL`           | The user's unique email address.          |
| `password`  | `VARCHAR(255)`     | `NOT NULL`                   | Hashed password for the user.             |
| `role`      | `ENUM('Admin', 'Staff')` | `NOT NULL`, `DEFAULT 'Staff'` | The user's role in the system.            |
| `status`    | `ENUM('Approved', 'Pending')` | `NOT NULL`, `DEFAULT 'Pending'` | Approval status of the user account.    |
| `created_at`| `TIMESTAMP`        | `NOT NULL`, `DEFAULT NOW()`    | Timestamp of when the user was created.   |

---

## Table: `Client`

Stores all information related to the patients.

| Column           | Type               | Constraints                  | Description                                      |
|------------------|--------------------|------------------------------|--------------------------------------------------|
| `id`             | `UUID`             | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier for the client.                |
| `name`           | `VARCHAR(255)`     | `NOT NULL`                   | The full name of the client.                     |
| `phone`          | `VARCHAR(50)`      | `UNIQUE`, `NOT NULL`           | The client's unique phone number.                |
| `address`        | `TEXT`             |                              | The client's physical address.                   |
| `gestational_age`| `VARCHAR(50)`      |                              | The client's current gestational age in weeks.   |
| `avatar_url`     | `VARCHAR(255)`     |                              | URL for the client's profile picture.            |
| `client_status_id`| `UUID`            | `FOREIGN KEY (ClientStatus.id)`| Links to the `ClientStatus` table.             |
| `created_at`     | `TIMESTAMP`        | `NOT NULL`, `DEFAULT NOW()`    | Timestamp of when the client record was created. |
| `updated_at`     | `TIMESTAMP`        | `NOT NULL`, `DEFAULT NOW()`    | Timestamp of the last update.                    |

---

## Table: `Appointment`

Stores all scheduled appointments.

| Column              | Type          | Constraints                      | Description                                        |
|---------------------|-----------------|----------------------------------|----------------------------------------------------|
| `id`                | `UUID`          | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier for the appointment.             |
| `client_id`         | `UUID`          | `FOREIGN KEY (Client.id)`        | The client the appointment is for.                 |
| `user_id`           | `UUID`          | `FOREIGN KEY (User.id)`          | The staff member assigned to the appointment.    |
| `appointment_type_id`|`UUID`          | `FOREIGN KEY (AppointmentType.id)`| The type of appointment.                           |
| `date`              | `DATE`          | `NOT NULL`                       | The date of the appointment.                       |
| `time_slot`         | `VARCHAR(50)`   | `NOT NULL`                       | The time slot for the appointment (e.g., "9:00 AM").|
| `status`            | `ENUM('due', 'completed', 'pending', 'cancelled')` | `NOT NULL`, `DEFAULT 'pending'` | The current status of the appointment.             |
| `created_at`        | `TIMESTAMP`     | `NOT NULL`, `DEFAULT NOW()`        | Timestamp of when the appointment was created.     |

---

## Table: `AppointmentType` (Lookup Table)

Stores the different types of appointments available.

| Column      | Type           | Constraints     | Description                             |
|-------------|----------------|-----------------|-----------------------------------------|
| `id`        | `UUID`         | `PRIMARY KEY`   | Unique identifier for the type.         |
| `name`      | `VARCHAR(255)` | `UNIQUE`, `NOT NULL` | The name of the appointment type (e.g., "Scan"). |
| `duration_mins` | `INTEGER`  | `NOT NULL`      | The default duration in minutes.        |

---

## Table: `ClientStatus` (Lookup Table)

Stores the different statuses that a client can have.

| Column      | Type           | Constraints      | Description                               |
|-------------|----------------|------------------|-------------------------------------------|
| `id`        | `UUID`         | `PRIMARY KEY`    | Unique identifier for the status.         |
| `name`      | `VARCHAR(255)` | `UNIQUE`, `NOT NULL`  | The name of the status (e.g., "Active"). |
| `color_class`| `VARCHAR(255)`| `NOT NULL`       | The Tailwind CSS class for display color. |

---

## Table: `ImportLog`

Keeps a history of all bulk client CSV imports.

| Column               | Type        | Constraints     | Description                                        |
|----------------------|-------------|-----------------|----------------------------------------------------|
| `id`                 | `UUID`      | `PRIMARY KEY`   | Unique identifier for the log entry.               |
| `file_name`          | `VARCHAR(255)`| `NOT NULL`      | The name of the imported CSV file.                 |
| `successful_imports` | `INTEGER`   | `NOT NULL`      | The number of clients successfully imported.       |
| `incomplete_records` | `INTEGER`   | `NOT NULL`      | The number of rows that had missing data.          |
| `status`             | `ENUM('Completed', 'Needs Review')` | `NOT NULL` | The final status of the import.                 |
| `created_at`         | `TIMESTAMP` | `NOT NULL`, `DEFAULT NOW()` | Timestamp of when the import was performed.      |
| `incomplete_data_json`| `JSONB`    |                 | A JSON object storing the rows that failed validation for later review.|

