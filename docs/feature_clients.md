# Feature: Client Management

## Purpose
Manage pregnant clients' information, track their gestational age, and maintain their status within the Antenatal Care (ANC) system.

## Data Schema (`clients` table)
- `id` (string, PK): Unique identifier.
- `name` (string): Full name.
- `phone` (string, Unique Index): Unique phone number.
- `address` (text, optional): Physical address.
- `gestationalAge` (integer): Recorded weeks at the time of entry.
- `lastUpdatedGestAgeAt` (timestamp): The date the gestational age was last recorded (used for auto-calculation).
- `clientStatusId` (FK): Links to `clientStatuses`.
- `avatar` (string, optional): URL to a placeholder image.

## Key Functionalities
1. **Gestational Age Auto-Calculation:**
   - Instead of manually updating every week, the app uses a utility `calculateCurrentGestationalAge(lastAge, lastUpdateDate)` that adds the weeks passed since the last update to the base age.
2. **Bulk CSV Import:**
   - **Upload:** Parses CSV using `papaparse`.
   - **Validation:** Checks for required headers (`name`, `phone`, `address`, `gestationalAge`).
   - **Partial Success:** Valid rows are added; invalid rows are sent to a `CsvReviewDialog`.
   - **Review System:** Users can fix missing data in a table UI and save the corrected records.
3. **Import Log:**
   - Tracks every CSV import with success/failure counts.
4. **Filtering & Sorting:**
   - Filter by Status (Active, Transferred, Inactive).
   - Filter by Gestational Age Range.
   - Sort by Name, Phone, Address, or Status.
5. **Export:**
   - Current filtered view can be downloaded as a CSV.

## Components
- `AddClientDialog`: Form to add a single client.
- `EditClientDialog`: Form to update details (updating gestational age resets the `lastUpdatedGestAgeAt` to today).
- `BulkAddClientsDialog`: Drop-zone and parser for CSV files.
- `CsvReviewDialog`: Table UI for correcting invalid CSV rows.
- `ClientDetailsDialog`: Read-only view of all client data.

## Server Actions
- `getClients()`: Returns all clients with joined status data.
- `addClient(data)`: Inserts new client.
- `updateClient(id, data)`: Updates existing client.
- `deleteClient(id)`: Removes client record.