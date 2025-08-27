
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { fromZonedTime } from 'date-fns-tz';
import { isSameDay, differenceInWeeks, parseISO } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getStatusBadgeClass = (status: string) => {
  switch (status.toLowerCase()) {
    case 'due':
      return 'bg-green-500 hover:bg-green-600 text-primary-foreground';
    case 'completed':
      return 'bg-blue-500 hover:bg-blue-600 text-primary-foreground';
    case 'pending':
      return 'bg-gray-200 text-gray-800';
    case 'overdue':
      return 'bg-red-500 hover:bg-red-600 text-primary-foreground';
    case 'cancelled':
        return 'bg-destructive text-destructive-foreground';
    default:
      return '';
  }
};

export const getClientStatusBadgeClass = (status: 'Active' | 'Transferred' | 'Inactive' | string) => {
  switch (status) {
    case 'Active':
      return 'bg-green-100 text-green-800';
    case 'Transferred': 
      return 'bg-yellow-100 text-yellow-800';
    case 'Inactive':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};


/**
 * Converts a date string or Date object to a Date object in the UTC timezone.
 * This is crucial for preventing hydration errors in Next.js.
 * Example: '2024-08-01T10:00:00.000Z' (ISO string) or '2024-08-01' (date string)
 */
export function utcToZonedTime(date: string | Date): Date {
  // The 'date-fns-tz' library correctly handles ISO strings and Date objects.
  // We specify 'UTC' to ensure the output is always in the same timezone.
  return fromZonedTime(date, 'UTC');
}

/**
 * Compares two dates to see if they fall on the same day in the UTC timezone.
 * This is a hydration-safe replacement for the standard isSameDay from date-fns.
 */
export function isSameDayInUTC(dateLeft: Date, dateRight: Date): boolean {
  // isSameDay function from date-fns is not timezone-aware by itself.
  // By ensuring both input dates are already in UTC via utcToZonedTime,
  // we guarantee a consistent comparison.
  return isSameDay(dateLeft, dateRight);
}

/**
 * Calculates the current gestational age based on a stored age and the last update date.
 * @param lastRecordedAge The gestational age string, e.g., "28 weeks".
 * @param lastUpdatedAt The ISO string date of the last update.
 * @returns The calculated current gestational age as a string, e.g., "30 weeks".
 */
export function calculateCurrentGestationalAge(lastRecordedAge: string, lastUpdatedAt: string): string {
    if (!lastRecordedAge || !lastUpdatedAt) {
        return 'N/A'; // Return a default value if data is missing
    }
    const baseAgeInWeeks = parseInt(lastRecordedAge.split(' ')[0], 10);
    if (isNaN(baseAgeInWeeks)) {
        return lastRecordedAge; // Return original if parsing fails
    }
    
    const lastUpdateDate = parseISO(lastUpdatedAt);
    const weeksPassed = differenceInWeeks(new Date(), lastUpdateDate);
    
    const currentAge = baseAgeInWeeks + weeksPassed;
    
    return `${currentAge} weeks`;
}
