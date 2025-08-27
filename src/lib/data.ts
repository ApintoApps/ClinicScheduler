

export type Appointment = {
    id: string;
    client: string;
    phone: string;
    date: string; // Using ISO string for date serialization
    time: string;
    type: string;
    status: 'due' | 'completed' | 'pending' | 'overdue' | 'cancelled';
};

const today = new Date('2024-08-01T12:00:00Z');
const yesterday = new Date('2024-07-31T12:00:00Z');
const tomorrow = new Date('2024-08-02T12:00:00Z');
const twoDaysAgo = new Date('2024-07-30T12:00:00Z');


export const appointmentsData: Appointment[] = [
  {
    id: "appt-1",
    client: "Afi Mawuli",
    phone: "024 123 4567",
    date: today.toISOString(),
    time: "8:00 AM - 9:00 AM",
    type: "Review",
    status: "due",
  },
  {
    id: "appt-2",
    client: "Grace Osei",
    phone: "233244567890",
    date: today.toISOString(),
    time: "8:00 AM - 9:00 AM",
    type: "Immunization",
    status: "pending",
  },
  {
    id: "appt-3",
    client: "Chidinma Okoro",
    phone: "050 555 1212",
    date: twoDaysAgo.toISOString(),
    time: "10:00 AM - 11:00 AM",
    type: "Check-up",
    status: "overdue",
  },
  {
    id: "appt-4",
    client: "Akosua Mensah",
    phone: "233201112233",
    date: yesterday.toISOString(),
    time: "9:00 AM - 10:00 AM",
    type: "Scan",
    status: "completed",
  },
  {
    id: "appt-5",
    client: "Ama Boateng",
    phone: "233207654321",
    date: today.toISOString(),
    time: "9:00 AM - 10:00 AM",
    type: "Check-up",
    status: "due",
  },
  {
    id: "appt-6",
    client: "Efua Asare",
    phone: "233209876543",
    date: tomorrow.toISOString(),
    time: "9:00 AM - 10:00 AM",
    type: "Review",
    status: "pending",
  },
];


export type Client = {
    name: string;
    phone: string;
    address: string;
    gestationalAge: number; // Stored as a number in weeks
    lastUpdatedAt: string; // ISO string for date
    status: 'Active' | 'Transferred' | 'Inactive';
    avatar: string;
};

const threeMonthsAgo = new Date();
threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

const threeAndAHalfMonthsAgo = new Date();
threeAndAHalfMonthsAgo.setMonth(threeAndAHalfMonthsAgo.getMonth() - 3);
threeAndAHalfMonthsAgo.setDate(threeAndAHalfMonthsAgo.getDate() - 15);

const fourMonthsAgo = new Date();
fourMonthsAgo.setMonth(fourMonthsAgo.getMonth() - 4);


export const initialClientsData: Client[] = [
  {
    name: "Afi Mawuli",
    phone: "024 123 4567",
    address: "123 Palm St, Accra",
    gestationalAge: 16,
    lastUpdatedAt: threeMonthsAgo.toISOString(),
    status: "Active",
    avatar: "https://placehold.co/40x40.png?text=AM"
  },
  {
    name: "Bolanle Adebayo",
    phone: "055 987 6543",
    address: "456 Baobab Ave, Kumasi",
    gestationalAge: 14,
    lastUpdatedAt: fourMonthsAgo.toISOString(),
    status: "Active",
    avatar: "https://placehold.co/40x40.png?text=BA"
  },
  {
    name: "Chidinma Okoro",
    phone: "050 555 1212",
    address: "789 Hibiscus Ln, Takoradi",
    gestationalAge: 22,
    lastUpdatedAt: threeAndAHalfMonthsAgo.toISOString(),
    status: "Transferred",
    avatar: "https://placehold.co/40x40.png?text=CO"
  },
  {
    name: "Dede Ayitey",
    phone: "020 888 9900",
    address: "101 Neem Rd, Cape Coast",
    gestationalAge: 18,
    lastUpdatedAt: threeMonthsAgo.toISOString(),
    status: "Active",
    avatar: "https://placehold.co/40x40.png?text=DA"
  },
  {
    name: "Efe Amor",
    phone: "027 333 4455",
    address: "212 Mango Blvd, Tamale",
    gestationalAge: 12,
    lastUpdatedAt: fourMonthsAgo.toISOString(),
    status: "Inactive",
    avatar: "https://placehold.co/40x40.png?text=EA"
  },
  {
    name: "Grace Osei",
    phone: "233244567890",
    address: "Accra, Greater Accra",
    gestationalAge: 15,
    lastUpdatedAt: threeAndAHalfMonthsAgo.toISOString(),
    status: "Active",
    avatar: "https://placehold.co/40x40.png?text=GO"
  },
  {
    name: "Akosua Mensah",
    phone: "233201112233",
    address: "Takoradi, Western Region",
    gestationalAge: 24,
    lastUpdatedAt: threeMonthsAgo.toISOString(),
    status: "Active",
    avatar: "https://placehold.co/40x40.png?text=AM"
  },
  {
    name: "Ama Boateng",
    phone: "233207654321",
    address: "Tema, Greater Accra",
    gestationalAge: 19,
    lastUpdatedAt: fourMonthsAgo.toISOString(),
    status: "Transferred",
    avatar: "https://placehold.co/40x40.png?text=AB"
  },
  {
    name: "Efua Asare",
    phone: "233209876543",
    address: "Ho, Volta Region",
    gestationalAge: 17,
    lastUpdatedAt: threeAndAHalfMonthsAgo.toISOString(),
    status: "Active",
    avatar: "https://placehold.co/40x40.png?text=EA"
  }
];

export type User = {
    name: string;
    email: string;
    role: 'Admin' | 'Staff';
    status: 'Approved' | 'Pending';
    joined: string;
};

export const usersData: User[] = [
    { name: 'Admin User', email: 'jakjoejoe@gmail.com', role: 'Admin', status: 'Approved', joined: '2023-01-15' },
    { name: 'Staff User 1', email: 'staff1@example.com', role: 'Staff', status: 'Approved', joined: '2023-02-20' },
    { name: 'Staff User 2', email: 'staff2@example.com', role: 'Staff', status: 'Pending', joined: '2024-07-20' },
    { name: 'Staff User 3', email: 'staff3@example.com', role: 'Staff', status: 'Approved', joined: '2023-05-10' },
];

export type ImportLogEntry = {
    id: string;
    date: string; // Using ISO string for date serialization
    fileName: string;
    successfulImports: number;
    incompleteRecords: number;
};
