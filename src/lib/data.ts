// This file now only contains the initial data structures for seeding the database.
// The application will fetch data from the database, not from these arrays.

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
    date: string; // Using ISO string for date serialization
    time: string;
    appointmentTypeId: string;
};

export const appointmentsData: Appointment[] = [
  {
    id: "appt-1",
    clientId: "client-1",
    appointmentStatusId: "status-2", // Due
    date: '2025-09-01T12:00:00Z',
    time: "8:00 AM - 9:00 AM",
    appointmentTypeId: "at-1",
  },
  {
    id: "appt-2",
    clientId: "client-6",
    appointmentStatusId: "status-1", // Pending
    date: '2025-09-01T12:00:00Z',
    time: "8:00 AM - 9:00 AM",
    appointmentTypeId: "at-5",
  },
  {
    id: "appt-3",
    clientId: "client-3",
    appointmentStatusId: "status-3", // Overdue
    date: '2025-08-28T12:00:00Z', // A date in the past relative to the others
    time: "10:00 AM - 11:00 AM",
    appointmentTypeId: "at-4",
  },
  {
    id: "appt-4",
    clientId: "client-7",
    appointmentStatusId: "status-4", // Completed
    date: '2025-08-29T12:00:00Z', // A date in the past relative to the others
    time: "9:00 AM - 10:00 AM",
    appointmentTypeId: "at-6",
  },
  {
    id: "appt-5",
    clientId: "client-8",
    appointmentStatusId: "status-2", // Due
    date: '2025-09-02T12:00:00Z',
    time: "9:00 AM - 10:00 AM",
    appointmentTypeId: "at-4",
  },
  {
    id: "appt-6",
    clientId: "client-9",
    appointmentStatusId: "status-1", // Pending
    date: '2025-09-04T12:00:00Z',
    time: "9:00 AM - 10:00 AM",
    appointmentTypeId: "at-1",
  },
];


export type Client = {
    id: string;
    name: string;
    phone: string;
    address: string;
    gestationalAge: number; // Stored as a number in weeks
    lastUpdatedGestAgeAt: string; // ISO string for date
    clientStatusId: string;
    avatar: string;
};

export const initialClientsData: Client[] = [
  {
    id: "client-1",
    name: "Afi Mawuli",
    phone: "024 123 4567",
    address: "123 Palm St, Accra",
    gestationalAge: 16,
    lastUpdatedGestAgeAt: "2025-05-01T10:00:00Z",
    clientStatusId: "cs-1", // Active
    avatar: "https://placehold.co/40x40.png?text=AM"
  },
  {
    id: "client-2",
    name: "Bolanle Adebayo",
    phone: "055 987 6543",
    address: "456 Baobab Ave, Kumasi",
    gestationalAge: 14,
    lastUpdatedGestAgeAt: "2025-04-15T11:30:00Z",
    clientStatusId: "cs-1", // Active
    avatar: "https://placehold.co/40x40.png?text=BA"
  },
  {
    id: "client-3",
    name: "Chidinma Okoro",
    phone: "050 555 1212",
    address: "789 Hibiscus Ln, Takoradi",
    gestationalAge: 23,
    lastUpdatedGestAgeAt: "2025-04-20T09:00:00Z",
    clientStatusId: "cs-2", // Transferred
    avatar: "https://placehold.co/40x40.png?text=CO"
  },
  {
    id: "client-4",
    name: "Dede Ayitey",
    phone: "020 888 9900",
    address: "101 Neem Rd, Cape Coast",
    gestationalAge: 18,
    lastUpdatedGestAgeAt: "2025-08-05T14:00:00Z",
    clientStatusId: "cs-1", // Active
    avatar: "https://placehold.co/40x40.png?text=DA"
  },
  {
    id: "client-5",
    name: "Efe Amor",
    phone: "027 333 4455",
    address: "212 Mango Blvd, Tamale",
    gestationalAge: 12,
    lastUpdatedGestAgeAt: "2025-08-01T16:00:00Z",
    clientStatusId: "cs-3", // Inactive
    avatar: "https://placehold.co/40x40.png?text=EA"
  },
  {
    id: "client-6",
    name: "Grace Osei",
    phone: "233244567890",
    address: "Accra, Greater Accra",
    gestationalAge: 15,
    lastUpdatedGestAgeAt: "2025-08-25T08:45:00Z",
    clientStatusId: "cs-1", // Active
    avatar: "https://placehold.co/40x40.png?text=GO"
  },
  {
    id: "client-7",
    name: "Akosua Mensah",
    phone: "233201112233",
    address: "Takoradi, Western Region",
    gestationalAge: 24,
    lastUpdatedGestAgeAt: "2025-08-10T13:00:00Z",
    clientStatusId: "cs-1", // Active
    avatar: "https://placehold.co/40x40.png?text=AM"
  },
  {
    id: "client-8",
    name: "Ama Boateng",
    phone: "233207654321",
    address: "Tema, Greater Accra",
    gestationalAge: 19,
    lastUpdatedGestAgeAt: "2025-08-12T15:10:00Z",
    clientStatusId: "cs-2", // Transferred
    avatar: "https://placehold.co/40x40.png?text=AB"
  },
  {
    id: "client-9",
    name: "Efua Asare",
    phone: "233209876543",
    address: "Ho, Volta Region",
    gestationalAge: 17,
    lastUpdatedGestAgeAt: "2025-08-28T11:00:00Z",
    clientStatusId: "cs-1", // Active
    avatar: "https://placehold.co/40x40.png?text=EA"
  }
];

export type User = {
    id: string;
    name: string;
    email: string;
    role: 'Admin' | 'Staff';
    userStatusId: string;
    joined: string;
    avatar: string;
};

export const usersData: User[] = [
    { id: 'user-1', name: 'Admin User', email: 'jakjoejoe@gmail.com', role: 'Admin', userStatusId: 'us-1', joined: '2023-01-15', avatar: 'https://placehold.co/40x40.png?text=AU' },
    { id: 'user-2', name: 'Staff User 1', email: 'staff1@example.com', role: 'Staff', userStatusId: 'us-1', joined: '2023-02-20', avatar: 'https://placehold.co/40x40.png?text=S1' },
    { id: 'user-3', name: 'Staff User 2', email: 'staff2@example.com', role: 'Staff', userStatusId: 'us-2', joined: '2024-07-20', avatar: 'https://placehold.co/40x40.png?text=S2' },
    { id: 'user-4', name: 'Staff User 3', email: 'staff3@example.com', role: 'Staff', userStatusId: 'us-1', joined: '2023-05-10', avatar: 'https://placehold.co/40x40.png?text=S3' },
];

export type ImportLogEntry = {
    id: string;
    date: string; // Using ISO string for date serialization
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
