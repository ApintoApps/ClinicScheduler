

'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ReminderForm } from './reminder-form';
import { Search, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Image from 'next/image';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useClientManager } from '@/hooks/use-client-manager';
import type { Client } from '@/lib/data';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

const mockReminderLog = [
    { id: 1, clientName: 'Afi Mawuli', clientAvatar: 'https://placehold.co/40x40.png?text=AM', message: 'Hi Afi, your appointment is on Sep 1, 2025 at 8:00 AM. See you soon!', date: '2025-08-31 10:00 AM', status: 'Sent' },
    { id: 2, clientName: 'Akosua Mensah', clientAvatar: 'https://placehold.co/40x40.png?text=AM', message: 'Hi Akosua, your appointment is on Aug 29, 2025 at 9:00 AM. See you soon!', date: '2025-08-28 11:30 AM', status: 'Delivered' },
    { id: 3, clientName: 'Ama Boateng', clientAvatar: 'https://placehold.co/40x40.png?text=AB', message: 'Hi Ama, your appointment is on Sep 2, 2025 at 9:00 AM. See you soon!', date: '2025-09-01 09:15 AM', status: 'Failed' },
    { id: 4, clientName: 'Grace Osei', clientAvatar: 'https://placehold.co/40x40.png?text=GO', message: 'Hi Grace, your appointment is on Sep 1, 2025 at 8:00 AM. See you soon!', date: '2025-08-31 10:05 AM', status: 'Delivered' },
];

export default function RemindersPage() {
  const { clients } = useClientManager();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const filteredClients = clients.filter(client => 
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.phone.includes(searchTerm)
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
        case 'Delivered':
            return <CheckCircle className="h-4 w-4 text-green-500" />;
        case 'Sent':
            return <Clock className="h-4 w-4 text-yellow-500" />;
        case 'Failed':
            return <XCircle className="h-4 w-4 text-red-500" />;
        default:
            return null;
    }
  }

  return (
    <Tabs defaultValue="generate">
        <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="generate">Generate Reminder</TabsTrigger>
            <TabsTrigger value="log">Reminder Log</TabsTrigger>
        </TabsList>
        <TabsContent value="generate" className="mt-6">
            <div className="grid md:grid-cols-2 gap-6 items-start">
                <Card className="h-full">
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
                <Card className="h-full">
                    <CardHeader>
                    <CardTitle>Generate SMS Reminder</CardTitle>
                    <CardDescription>
                        Use our AI to craft a personalized SMS reminder for your clients.
                    </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ReminderForm selectedClient={selectedClient} />
                    </CardContent>
                </Card>
            </div>
        </TabsContent>
        <TabsContent value="log" className="mt-6">
             <Card>
                <CardHeader>
                    <CardTitle>Reminder Log</CardTitle>
                    <CardDescription>A history of all SMS reminders sent to clients.</CardDescription>
                </CardHeader>
                <CardContent>
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Client</TableHead>
                                <TableHead>Message</TableHead>
                                <TableHead>Date Sent</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {mockReminderLog.map(log => (
                                <TableRow key={log.id}>
                                    <TableCell>
                                         <div className="flex items-center gap-3">
                                            <Image src={log.clientAvatar} alt={log.clientName} width={40} height={40} className="rounded-full" data-ai-hint="woman portrait" />
                                            <span className="font-medium">{log.clientName}</span>
                                         </div>
                                    </TableCell>
                                    <TableCell className="text-sm text-muted-foreground max-w-sm truncate">{log.message}</TableCell>
                                    <TableCell>{log.date}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className="flex items-center gap-2">
                                            {getStatusIcon(log.status)}
                                            {log.status}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </TabsContent>
    </Tabs>
  );
}
