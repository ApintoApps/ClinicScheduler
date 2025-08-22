

'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ReminderForm } from './reminder-form';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Image from 'next/image';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';

type Client = {
    name: string;
    phone: string;
    address: string;
    gestationalAge: string;
    status: string;
    avatar: string;
};

const initialClients: Client[] = [
  {
    name: "Afi Mawuli",
    phone: "024 123 4567",
    address: "123 Palm St, Accra",
    gestationalAge: "32 weeks",
    status: "Active",
    avatar: "https://placehold.co/40x40.png?text=AM"
  },
  {
    name: "Bolanle Adebayo",
    phone: "055 987 6543",
    address: "456 Baobab Ave, Kumasi",
    gestationalAge: "28 weeks",
    status: "Due",
    avatar: "https://placehold.co/40x40.png?text=BA"
  },
  {
    name: "Chidinma Okoro",
    phone: "050 555 1212",
    address: "789 Hibiscus Ln, Takoradi",
    gestationalAge: "36 weeks",
    status: "Overdue",
    avatar: "https://placehold.co/40x40.png?text=CO"
  },
  {
    name: "Dede Ayitey",
    phone: "020 888 9900",
    address: "101 Neem Rd, Cape Coast",
    gestationalAge: "30 weeks",
    status: "Active",
    avatar: "https://placehold.co/40x40.png?text=DA"
  },
  {
    name: "Efe Amor",
    phone: "027 333 4455",
    address: "212 Mango Blvd, Tamale",
    gestationalAge: "25 weeks",
    status: "Active",
    avatar: "https://placehold.co/40x40.png?text=EA"
  },
];


export default function RemindersPage() {
  const [clients] = useState(initialClients);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const filteredClients = clients.filter(client => 
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.phone.includes(searchTerm)
  );

  return (
    <div className="grid md:grid-cols-2 gap-6 items-start">
        <Card>
            <CardHeader>
                <CardTitle>Select a Client</CardTitle>
                <CardDescription>
                    Search for a client to send a reminder to.
                </CardDescription>
                 <div className="relative pt-2">
                    <Search className="absolute left-2.5 top-4 h-4 w-4 text-muted-foreground" />
                    <Input 
                        placeholder="Search clients..." 
                        className="pl-8" 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-96">
                    <Table>
                        <TableBody>
                            {filteredClients.map(client => (
                                <TableRow 
                                    key={client.phone} 
                                    onClick={() => setSelectedClient(client)}
                                    className={`cursor-pointer ${selectedClient?.phone === client.phone ? 'bg-muted' : ''}`}
                                >
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Image src={client.avatar} alt={client.name} width={40} height={40} className="rounded-full" data-ai-hint="woman portrait" />
                                            <div>
                                                <p className="font-medium">{client.name}</p>
                                                <p className="text-sm text-muted-foreground">{client.phone}</p>
                                                <p className="text-sm text-muted-foreground hidden sm:block">{client.address}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </ScrollArea>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
            <CardTitle>Generate SMS Reminder</CardTitle>
            <CardDescription>
                Use our AI to craft a personalized SMS reminder for your clients. Just provide the
                client's name and their appointment details.
            </CardDescription>
            </CardHeader>
            <CardContent>
                <ReminderForm selectedClient={selectedClient} />
            </CardContent>
        </Card>
    </div>
  );
}
