// This file now contains types and initial data for seeding the database.

export type AppointmentStatus = {
    id: string;
    name: 'Pending' | 'Due' | 'Overdue' | 'Completed' | 'Cancelled';
};

export const appointmentStatusData: AppointmentStatus[] = [
    { id: 'status-1', name: 'Pending' },
    { id: 'status-2', name: 'Due' },
    { id: 'status-3', name: 'Overdue' },
    { id: 'status-4', name: 'Completed' },
    { id: 'status-5', name: 'Cancelled' },
];

export type ClientStatus = {
    id: string;
    name: 'Active' | 'Transferred' | 'Inactive';
};

export const clientStatusData: ClientStatus[] = [
    { id: 'cs-1', name: 'Active' },
    { id: 'cs-2', name: 'Transferred' },
    { id: 'cs-3', name: 'Inactive' },
];

export type UserStatus = {
    id: string;
    name: 'Approved' | 'Pending';
};

export const userStatusData: UserStatus[] = [
    { id: 'us-1', name: 'Approved' },
    { id: 'us-2', name: 'Pending' },
];

export type AppointmentType = {
    id: string;
    name: string;
    duration: string;
};

export type Appointment = {
    id: string;
    clientId: string;
    appointmentStatusId: string;
    date: string; // ISO string
    time: string;
    appointmentTypeId: string;
};

export const appointmentsData: Omit<Appointment, 'id'>[] = [
  {
    clientId: "client-1",
    appointmentStatusId: "status-2",
    date: '2025-09-01T12:00:00Z',
    time: "8:00 AM - 9:00 AM",
    appointmentTypeId: "at-1",
  },
  {
    clientId: "client-6",
    appointmentStatusId: "status-1",
    date: '2025-09-01T12:00:00Z',
    time: "8:00 AM - 9:00 AM",
    appointmentTypeId: "at-5",
  },
];


export type Client = {
    id: string;
    name: string;
    phone: string;
    address: string | null;
    gestationalAge: number;
    lastUpdatedGestAgeAt: string;
    clientStatusId: string;
    avatar: string | null;
};

export const initialClientsData: Omit<Client, 'id'>[] = [
  {
    name: "Afi Mawuli",
    phone: "024 123 4567",
    address: "123 Palm St, Accra",
    gestationalAge: 16,
    lastUpdatedGestAgeAt: "2025-05-01T10:00:00Z",
    clientStatusId: "cs-1",
    avatar: "https://placehold.co/40x40.png?text=AM"
  },
  {
    name: "Bolanle Adebayo",
    phone: "055 987 6543",
    address: "456 Baobab Ave, Kumasi",
    gestationalAge: 14,
    lastUpdatedGestAgeAt: "2025-04-15T11:30:00Z",
    clientStatusId: "cs-1",
    avatar: "https://placehold.co/40x40.png?text=BA"
  },
];

export type User = {
    id: string;
    name: string;
    email: string;
    role: 'Admin' | 'Staff';
    userStatusId: string;
    joined: string;
    avatar: string | null;
};

export const usersData: Omit<User, 'id'>[] = [
    { name: 'Admin User', email: 'admin@aintogh.com', role: 'Admin', userStatusId: 'us-1', joined: '2023-01-15', avatar: 'https://placehold.co/40x40.png?text=AU' },
    { name: 'Staff User 1', email: 'staff1@aintogh.com', role: 'Staff', userStatusId: 'us-1', joined: '2023-02-20', avatar: 'https://placehold.co/40x40.png?text=S1' },
];

export type ImportLogEntry = {
    id: string;
    date: string;
    fileName: string;
    successfulImports: number;
    incompleteRecords: number;
};


export const allTimeSlots = [
    "8:00 AM - 9:00 AM",
    "9:00 AM - 10:00 AM",
    "10:00 AM - 11:00 AM",
    "11:00 AM - 12:00 PM",
    "12:00 PM - 1:00 PM",
    "1:00 PM - 2:00 PM",
    "2:00 PM - 3:00 PM",
    "3:00 PM - 4:00 PM",
    "4:00 PM - 5:00 PM",
];
