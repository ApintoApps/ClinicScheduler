# Feature: System Settings & User Management

## Purpose
Configure system-wide constraints, manage staff access, and customize ANC-specific metadata.

## User Management
- **User Roles:** Admin (Full access), Staff (Restricted access).
- **User Status:** Approved, Pending (New registrations default to Pending).
- **Actions:** Add User, Change Role, Update Status, Delete User, Reset Password.
- **Self-Protection:** Logged-in admin cannot delete themselves or change their own status.

## Scheduling Settings
- **Daily/Hourly Limits:** Numeric inputs that control the `availableTimeSlots` logic in scheduling forms.
- **Available Hours:** Toggle switches for each 1-hour time slot from 8:00 AM to 5:00 PM.
- **Appointment Types:** Manage the list of services (e.g., Review, Lab, Ultrasound) and their typical durations.

## Metadata Customization
- **Client Statuses:** Manage the labels (Active, Transferred, Inactive) and their associated UI colors.

## Advanced Actions
- **Clear Cache:** A "danger zone" button that wipes all `localStorage` data and reloads the page (used for clearing mock data or resetting the prototype).

## Architecture
- **Settings State:** Handled by `useSettingsManager` which persists settings to the database/localStorage.
- **User Actions:** Server Actions for updating user roles and statuses.