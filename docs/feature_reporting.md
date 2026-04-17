# Feature: Reporting & Analytics

## Purpose
Provide data visualization and downloadable CSV reports for administrative oversight.

## Dashboard Analytics
- **KPI Cards:** Today's Progress, Upcoming, Due this week, Overdue.
- **Weekly Overview:** Bar chart (`Recharts`) showing total appointments per day.
- **Popular Time Slots:** Vertical bar chart showing which hours are most booked.
- **Client Growth:** Area chart showing new client registrations over time.

## Detailed Reports
A dedicated Reporting page with tabs for:
1. **Client List:** Advanced filtering by status and name.
2. **Appointment Schedules:** Filtering by status, type, and custom date ranges.
3. **User List:** Overview of staff members and admins.

## CSV Generation Logic
- **Process:**
  1. Filter the data based on UI state.
  2. Map the data objects to flat arrays.
  3. Join with commas and newlines.
  4. Create a `Blob` with `text/csv` type.
  5. Trigger a programmatic download using a temporary `<a>` tag.
- **Component:** `DownloadReportDialog` allows users to specify the filename before saving.

## Components
- `ResponsiveContainer` (from Recharts): Ensures charts fit different screen sizes.
- `DownloadReportDialog`: Modal for confirming export settings.