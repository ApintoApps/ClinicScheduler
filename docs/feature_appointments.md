# Feature: Appointment Scheduling

## Purpose
Schedule, track, and manage ANC appointments for clients, ensuring scheduling limits are respected.

## Data Schema (`appointments` table)
- `id` (string, PK): Unique identifier.
- `clientId` (FK): Link to the `clients` table.
- `appointmentStatusId` (FK): Link to `appointmentStatuses` (Pending, Due, Overdue, Completed, Cancelled).
- `appointmentTypeId` (FK): Link to `appointmentTypes` (Routine, Lab, Scan, etc.).
- `date` (timestamp): The scheduled date.
- `time` (string): The selected time slot (e.g., "8:00 AM - 9:00 AM").

## Key Functionalities
1. **Time Slot Management:**
   - Availability is checked based on `hourlySchedulingLimit` (defined in Settings).
   - A slot becomes "Full" if the number of appointments for that date and time equals the limit.
2. **Filtering:**
   - Search by Client Name.
   - Filter by Status or Appointment Type.
   - Filter by Date Range (using `react-day-picker`).
3. **Rescheduling:**
   - A dedicated dialog to update date, time slot, and type.
4. **Bulk Actions:**
   - Select multiple appointments to: Mark as Complete, Send Reminders, or Cancel.
5. **Dashboard Integration:**
   - Shows counts for "Today's Appointments", "Overdue Visits", and "Upcoming".

## Logic & Constraints
- **UTC Safety:** Date comparisons must use `isSameDayInUTC` to avoid timezone shifts between client and server.
- **Cascading Deletes:** Deleting a client should ideally cancel their appointments.

## Components
- `AppointmentsList`: Grouped by date and then by time.
- `ScheduleAppointmentDialog`: Stepper-like form to select a client (with search) and then choose date/time/type.
- `RescheduleDialog`: Specialized form for editing existing appointments.
- `AppointmentFilters`: Popover containing all filter controls.

## Server Actions
- `getAppointments()`: Returns all appointments with joined client, status, and type data.
- `addAppointment(data)`: Creates a record with default 'Pending' status.
- `updateAppointment(id, data)`: Updates status, time, or date.
- `deleteAppointment(id)`: Cancels/Removes the appointment.