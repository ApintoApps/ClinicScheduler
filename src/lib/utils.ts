
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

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
    case 'active':
      return 'bg-green-100 text-green-800';
    // The 'Due' and 'Overdue' for clients have different colors than appointments.
    case 'due': 
      return 'bg-yellow-100 text-yellow-800';
    case 'overdue':
      return 'bg-red-100 text-red-800';
    default:
      return '';
  }
};

    